import { ForbiddenException, Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { CreateExhibitorDto, ExhibitorResponseDto } from './dto/create-exhibitor.dto.js';
import { UpdateExhibitorDto } from './dto/update-exhibitor.dto.js';
import { AllocationStatus, BoothStatus, ExhibitorStatus, MembershipStatus } from '../../../generated/prisma/enums.js';

interface ExhibitorWithRelation {
  id: string;
  expoId: string;
  companyName: string;
  description?: string | null;
  websiteUrl?: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone?: string | null;
  category?: string | null;
  status: ExhibitorStatus;
  createdAt: Date;
  updatedAt: Date;
  allocations?: Array<{
    status: AllocationStatus;
    booth: {
      id: string;
      boothCode: string;
      zone: {
        id: string;
        name: string;
      };
    };
  }>;
}

@Injectable()
export class ExhibitorsService {
  constructor(private readonly prisma: PrismaService) { }

  async createExhibitor(expoId: string, dto: CreateExhibitorDto): Promise<ExhibitorResponseDto> {

    const existingExhibitor = await this.prisma.exhibitor.findFirst({
      where: {
        expoId,
        contactEmail: dto.contactEmail,
      },
    })

    if (existingExhibitor) {
      throw new ConflictException("An exhibitor with this contact email already exists in this expo")
    }

    const exhibitor = await this.prisma.exhibitor.create({
      data: {
        expoId,
        companyName: dto.companyName,
        contactEmail: dto.contactEmail,
        contactName: dto.contactName,
        description: dto.description ?? null,
        websiteUrl: dto.websiteUrl ?? null,
        status: dto.status ?? ExhibitorStatus.Invited,
        category: dto.category ?? null,
        contactPhone: dto.contactPhone ?? null
      },
    })

    return this.toSafeExhibitor(exhibitor)
  }

  async getExhibitors(expoId: string): Promise<ExhibitorResponseDto[]> {

    const exhibitors = await this.prisma.exhibitor.findMany({
      where: {
        expoId,
      },
      include: {
        allocations: {
          where: {
            status: AllocationStatus.Active,
          },
          include: {
            booth: {
              include: {
                zone: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    })

    return exhibitors.map((exhibitor) => this.toSafeExhibitor(exhibitor));
  }

  async getExhibitorById(expoId: string, exhibitorId: string): Promise<ExhibitorResponseDto> {

    const exhibitor = await this.prisma.exhibitor.findFirst({
      where: {
        id: exhibitorId,
        expoId
      },
      include: {
        allocations: {
          where: {
            status: AllocationStatus.Active,
          },
          include: {
            booth: {
              include: {
                zone: true
              }
            }
          }
        }
      }
    })

    if (!exhibitor) {
      throw new NotFoundException(`Exhibitor with ID ${exhibitorId} not found in this expo`);
    }

    return this.toSafeExhibitor(exhibitor);
  }

  async updateExhibitor(
    expoId: string,
    exhibitorId: string,
    dto: UpdateExhibitorDto,
  ): Promise<ExhibitorResponseDto> {
    const exhibitor = await this.prisma.exhibitor.findFirst({
      where: {
        id: exhibitorId,
        expoId,
      },
    });

    if (!exhibitor) {
      throw new NotFoundException(
        `Exhibitor with ID ${exhibitorId} not found in this expo`,
      );
    }

    if (
      dto.contactEmail &&
      dto.contactEmail.toLowerCase() !== exhibitor.contactEmail.toLowerCase()
    ) {
      const existing = await this.prisma.exhibitor.findFirst({
        where: {
          expoId,
          contactEmail: dto.contactEmail,
          id: { not: exhibitorId },
        },
      });

      if (existing) {
        throw new ConflictException(
          'An exhibitor with this contact email already exists in this expo',
        );
      }
    }

    if (dto.status === ExhibitorStatus.Withdrawn) {
      const activeAlloc = await this.prisma.boothAllocation.findFirst({
        where: {
          exhibitorId,
          status: AllocationStatus.Active,
        }
      })

      if (activeAlloc) {
        await this.prisma.boothAllocation.update({
          where: {
            id: activeAlloc.id
          },
          data: {
            status: AllocationStatus.Released,
            releasedAt: new Date(),
          },
        });

        await this.prisma.booth.update({
          where: {
            id: activeAlloc.boothId,
          },
          data: {
            status: BoothStatus.Available,
          }
        })
      }
    }

    const updatedExhibitor = await this.prisma.exhibitor.update({
      where: {
        id: exhibitorId,
      },
      data: {
        ...(dto.companyName && { companyName: dto.companyName }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.websiteUrl !== undefined && { websiteUrl: dto.websiteUrl }),
        ...(dto.contactName && { contactName: dto.contactName }),
        ...(dto.contactEmail && { contactEmail: dto.contactEmail }),
        ...(dto.contactPhone !== undefined && { contactPhone: dto.contactPhone }),
        ...(dto.status && { status: dto.status }),
      },
      include: {
        allocations: {
          where: {
            status: AllocationStatus.Active,
          },
          include: {
            booth: {
              include: {
                zone: true,
              },
            },
          },
        },
      },
    });

    return this.toSafeExhibitor(updatedExhibitor);
  }

  async deleteExhibitor(expoId: string, exhibitorId: string): Promise<{ message: string }> {

    const exhibitor = await this.prisma.exhibitor.findFirst({
      where: {
        id: exhibitorId,
        expoId,
      }
    })

    if (!exhibitor) {
      throw new NotFoundException(`exhibitor with id ${exhibitorId} not found in this expo`)
    }

    const activeAllocation = await this.prisma.boothAllocation.findFirst({
      where: {
        exhibitorId,
        status: AllocationStatus.Active,
      }
    })

    if (activeAllocation) {
      throw new BadRequestException(`exhibitor ${exhibitor.companyName} has an active booth allocation and cannot be deleted`)
    }

    await this.prisma.exhibitor.delete({
      where: {
        id: exhibitorId,
      }
    })

    return { message: "exhibitor deleted successfully" }
  }

  private toSafeExhibitor(exhibitor: ExhibitorWithRelation): ExhibitorResponseDto {
    const activeAlloc = exhibitor.allocations?.[0]

    return {
      id: exhibitor.id,
      expoId: exhibitor.expoId,
      companyName: exhibitor.companyName,
      description: exhibitor.description ?? null,
      websiteUrl: exhibitor.websiteUrl ?? null,
      contactName: exhibitor.contactName,
      contactEmail: exhibitor.contactEmail,
      contactPhone: exhibitor.contactPhone ?? null,
      category: exhibitor.category ?? null,
      status: exhibitor.status,
      createdAt: exhibitor.createdAt,
      updatedAt: exhibitor.updatedAt,
      currentBooth: activeAlloc
        ? {
          boothId: activeAlloc.booth.id,
          boothCode: activeAlloc.booth.boothCode,
          zoneId: activeAlloc.booth.zone.id,
          zoneName: activeAlloc.booth.zone.name,
        }
        : null,
    };
  }
}
