import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { BoothAllocationResponseDto, CreateAllocationDto } from './dto/create-allocation.dto.js';
import { AllocationStatus, BoothStatus, ExhibitorStatus } from '../../../generated/prisma/enums.js';


interface AllocationWithRelation {
  id: string;
  boothId: string;
  exhibitorId: string;
  allocatedById: string;
  status: AllocationStatus;
  allocatedAt: Date;
  releasedAt: Date | null;
  booth?: {
    id: string;
    boothCode: string;
    zoneId: string;
    zone?: {
      id: string;
      name: string;
    } | null;
  } | null,
  exhibitor?: {
    id: string;
    companyName: string;
    contactName: string;
    contactEmail: string;
  } | null,
  allocatedBy?: {
    id: string;
    username: string;
    displayName: string | null;
  } | null,
}


@Injectable()
export class AllocationsService {
  constructor(private readonly prisma: PrismaService) { }

  async createAllocation(expoId: string, userId: string, dto: CreateAllocationDto): Promise<BoothAllocationResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      const booth = await tx.booth.findFirst({
        where: {
          id: dto.boothId,
          zone: {
            expoId,
          },
        },
        include: {
          zone: true,
          allocations: {
            where: {
              status: AllocationStatus.Active,
            },
          },
        },
      });

      if (!booth) {
        throw new NotFoundException(`Booth with ID ${dto.boothId} not found in this expo`);
      }

      if (booth.status !== BoothStatus.Available || booth.allocations.length > 0) {
        throw new ConflictException('Selected booth is not available for allocation.');
      }

      const exhibitor = await tx.exhibitor.findFirst({
        where: {
          id: dto.exhibitorId,
          expoId,
        },
        include: {
          allocations: {
            where: {
              status: AllocationStatus.Active,
            },
          },
        },
      });

      if (!exhibitor) {
        throw new NotFoundException('The exhibitor was not found');
      }

      if (exhibitor.status === ExhibitorStatus.Withdrawn) {
        throw new BadRequestException('Exhibitor is not eligible for booth allocation.');
      }

      if (exhibitor.allocations.length > 0) {
        throw new ConflictException('Exhibitor already has an active allocation.');
      }

      const boothAllocation = await tx.boothAllocation.create({
        data: {
          boothId: dto.boothId,
          exhibitorId: dto.exhibitorId,
          allocatedById: userId,
          status: AllocationStatus.Active,
        },
        include: {
          booth: {
            include: {
              zone: true,
            },
          },
          exhibitor: true,
          allocatedBy: {
            select: {
              id: true,
              username: true,
              displayName: true,
            },
          },
        },
      });

      await tx.booth.update({
        where: {
          id: dto.boothId,
        },
        data: {
          status: BoothStatus.Reserved,
        },
      });

      if (exhibitor.status === ExhibitorStatus.Invited) {
        await tx.exhibitor.update({
          where: {
            id: dto.exhibitorId,
          },
          data: {
            status: ExhibitorStatus.Confirmed,
          },
        });
      }

      return this.toSafeAllocation(boothAllocation);
    });
  }

  async getAllocations(expoId: string, status?: AllocationStatus): Promise<BoothAllocationResponseDto[]> {

    const allocations = await this.prisma.boothAllocation.findMany({
      where: {
        booth: {
          zone: {
            expoId,
          },
        },
        ...(status ? { status } : {}),
      },
      include: {
        booth: {
          include: {
            zone: true,
          },
        },
        exhibitor: true,
        allocatedBy: {
          select: {
            id: true,
            username: true,
            displayName: true,
          },
        },
      },
      orderBy: {
        allocatedAt: 'desc',
      },
    });

    return allocations.map((allocation) => this.toSafeAllocation(allocation));
  }

  async getAllocationById(expoId: string, id: string): Promise<BoothAllocationResponseDto> {

    const allocation = await this.prisma.boothAllocation.findFirst({
      where: {
        id,
        booth: {
          zone: {
            expoId
          },
        },
      },
      include: {
        booth: {
          include: {
            zone: true,
          },
        },
        exhibitor: true,
        allocatedBy: {
          select: {
            id: true,
            username: true,
            displayName: true,
          },
        },
      },
    });

    if (!allocation) {
      throw new NotFoundException(`Allocation with ID ${id} not found`);
    }

    return this.toSafeAllocation(allocation);
  }

  async releaseAllocation(expoId: string, id: string): Promise<BoothAllocationResponseDto> {

    const allocations = await this.prisma.boothAllocation.findFirst({
      where: {
        id,
        booth: {
          zone: {
            expoId,
          },
        },
      },
    });

    if (!allocations) {
      throw new NotFoundException(`Allocation with ID ${id} not found in this expo`)
    }

    if (allocations.status === AllocationStatus.Released) {
      throw new BadRequestException("This booth allocation has already been released")
    }

    return this.prisma.$transaction(async (tx) => {

      const updatedAllocation = await tx.boothAllocation.update({
        where: {
          id,
        },
        data: {
          status: AllocationStatus.Released,
          releasedAt: new Date(),
        },
        include: {
          booth: {
            include: {
              zone: true,
            },
          },
          exhibitor: true,
          allocatedBy: {
            select: {
              id: true,
              username: true,
              displayName: true,
            },
          },
        },
      });

      await tx.booth.update({
        where: {
          id: allocations.boothId,
        },
        data: {
          status: BoothStatus.Available,
        },
      });

      return this.toSafeAllocation(updatedAllocation);

    });
  }

  private toSafeAllocation(allocation: AllocationWithRelation): BoothAllocationResponseDto {
    return {
      id: allocation.id,
      boothId: allocation.boothId,
      exhibitorId: allocation.exhibitorId,
      allocatedById: allocation.allocatedById,
      status: allocation.status,
      allocatedAt: allocation.allocatedAt,
      releasedAt: allocation.releasedAt ?? null,
      booth: allocation.booth ? {
        id: allocation.booth.id,
        boothCode: allocation.booth.boothCode,
        zoneId: allocation.booth.zoneId,
        zoneName: allocation.booth.zone?.name ?? '',
      } : undefined,
      exhibitor: allocation.exhibitor ? {
        id: allocation.exhibitor.id,
        companyName: allocation.exhibitor.companyName,
        contactName: allocation.exhibitor.contactName,
        contactEmail: allocation.exhibitor.contactEmail,
      } : undefined,
      allocatedBy: allocation.allocatedBy ? {
        id: allocation.allocatedBy.id,
        username: allocation.allocatedBy.username,
        displayName: allocation.allocatedBy.displayName,
      } : undefined,
    }
  }
}
