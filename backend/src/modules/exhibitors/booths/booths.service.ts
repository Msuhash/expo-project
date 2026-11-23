import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { BoothResponseDto, BoothZoneSummaryDto, CreateBoothDto } from './dto/create-booth.dto.js';
import { AllocationStatus, BoothStatus } from '../../../generated/prisma/enums.js';
import { UpdateBoothDto } from './dto/update-booth.dto.js';


interface BoothWithRelation {
  id: string;
  zoneId: string;
  boothCode: string;
  status: BoothStatus;
  description?: string | null;
  sizeDescription?: string | null;
  createdAt: Date;
  updatedAt: Date;
  zone?: BoothZoneSummaryDto;
  allocations?: Array<{
    status: AllocationStatus;
    exhibitor: {
      id: string;
      companyName: string;
      contactName: string;
      contactEmail: string;
    };
  }>
}


@Injectable()
export class BoothsService {
  constructor(private readonly prisma: PrismaService) { }

  async createBooth(expoId: string, dto: CreateBoothDto): Promise<BoothResponseDto> {

    const zone = await this.prisma.showcaseZone.findFirst({
      where: {
        id: dto.zoneId,
        expoId,
      },
    });

    if (!zone) {
      throw new NotFoundException("The zone is not found")
    }

    const existingBoothCode = await this.prisma.booth.findFirst({
      where: {
        zoneId: dto.zoneId,
        boothCode: {
          equals: dto.boothCode,
          mode: 'insensitive',
        },
      },
    });

    if (existingBoothCode) {
      throw new ConflictException("The BoothCOde is already present, provide another BoothCode")
    }

    const booth = await this.prisma.booth.create({
      data: {
        boothCode: dto.boothCode.toUpperCase(),
        description: dto.description,
        sizeDescription: dto.sizeDescription,
        zoneId: dto.zoneId,
        status: dto.status ?? BoothStatus.Available,
      },
      include: {
        zone: true,
      }
    })

    return this.toSafeBooth(booth)
  }

  async getBooths(expoId: string, zoneId?: string): Promise<BoothResponseDto[]> {

    if (zoneId) {
      const zone = await this.prisma.showcaseZone.findFirst({
        where: {
          id: zoneId,
          expoId,
        },
      });

      if (!zone) {
        throw new NotFoundException(`Zone with ID ${zoneId} not found in this expo`);
      }
    }

    const booths = await this.prisma.booth.findMany({
      where: {
        ...(zoneId ? { zoneId } : {}),
        zone: {
          expoId,
        },
      },
      orderBy: { boothCode: 'asc' },
      include: {
        zone: true,
        allocations: {
          where: {
            status: AllocationStatus.Active,
          },
          include: {
            exhibitor: true,
          },
        },
      },
    });

    return booths.map((booth) => this.toSafeBooth(booth));
  }

  async getBoothById(expoId: string, id: string): Promise<BoothResponseDto> {

    const booth = await this.prisma.booth.findFirst({
      where: {
        id,
        zone: {
          expoId,
        }
      },
      include: {
        zone: true,
        allocations: {
          where: {
            status: AllocationStatus.Active,
          },
          include: {
            exhibitor: true,
          },
        },
      },
    });

    if (!booth) {
      throw new NotFoundException(`Booth with ID ${id} not found in this expo`)
    }

    return this.toSafeBooth(booth)
  }

  async updateBooth(expoId: string, id: string, dto: UpdateBoothDto): Promise<BoothResponseDto> {

    const booth = await this.prisma.booth.findFirst({
      where: {
        id,
        zone: {
          expoId
        },
      },
    });

    if (!booth) {
      throw new NotFoundException(`Booth with ID ${id} not found`)
    }

    if (dto.boothCode && booth.boothCode.toLowerCase() !== dto.boothCode.toLowerCase()) {
      const existingBoothCode = await this.prisma.booth.findFirst({
        where: {
          zoneId: booth.zoneId,
          boothCode: {
            equals: dto.boothCode,
            mode: 'insensitive',
          },
          id: { not: id }
        },
      });

      if (existingBoothCode) {
        throw new ConflictException(`Booth code ${dto.boothCode} is already taken`)
      }
    }

    const updatedBooth = await this.prisma.booth.update({
      where: {
        id,
      },
      data: {
        ...(dto.boothCode !== undefined && { boothCode: dto.boothCode }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.sizeDescription !== undefined && { sizeDescription: dto.sizeDescription }),
        ...(dto.status !== undefined && { status: dto.status }),
      },
      include: {
        zone: true,
        allocations: {
          where: {
            status: AllocationStatus.Active,
          },
          include: {
            exhibitor: true,
          },
        },
      },
    });

    return this.toSafeBooth(updatedBooth);
  }

  async deleteBooth(expoId: string, id: string): Promise<{ message: string }> {

    const booth = await this.prisma.booth.findFirst({
      where: {
        id,
        zone: {
          expoId,
        },
      },
      include: {
        allocations: {
          where: {
            status: AllocationStatus.Active,
          },
        },
      },
    });

    if (!booth) {
      throw new NotFoundException(`Booth with ID ${id} not found in this expo`)
    }

    if (booth.allocations && booth.allocations.length > 0) {
      throw new ConflictException(
        `Cannot delete booth "${booth.boothCode}" because it is currently allocated to an exhibitor. Please release the allocation first.`
      );
    }

    await this.prisma.booth.delete({
      where: {
        id,
      },
    })

    return { message: "Booth deleted successfully" }

  }

  private toSafeBooth(booth: BoothWithRelation): BoothResponseDto {
    const activeAlloc = booth.allocations?.find(
      (a) => a.status === AllocationStatus.Active,
    ) ?? booth.allocations?.[0];

    return {
      id: booth.id,
      zoneId: booth.zoneId,
      boothCode: booth.boothCode,
      status: booth.status,
      description: booth.description ?? null,
      sizeDescription: booth.sizeDescription ?? null,
      createdAt: booth.createdAt,
      updatedAt: booth.updatedAt,
      zone: booth.zone ? {
        id: booth.zone.id,
        name: booth.zone.name,
      } : undefined,
      currentExhibitor: activeAlloc?.exhibitor ? {
        id: activeAlloc.exhibitor.id,
        companyName: activeAlloc.exhibitor.companyName,
        contactName: activeAlloc.exhibitor.contactName,
        contactEmail: activeAlloc.exhibitor.contactEmail,
      } : null,
    };
  }
}
