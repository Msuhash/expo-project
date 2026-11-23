import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { CreateZoneDto, ZoneBoothSummaryDto, ZoneResponseDto } from './dto/create-zone.dto.js';
import { UpdateZoneDto } from './dto/update-zone.dto.js';

interface ZoneWithRelation {
  id: string;
  expoId: string;
  name: string;
  description?: string | null;
  position?: number | null;
  createdAt: Date;
  updatedAt: Date;
  boothCount?: number;
  booths?: ZoneBoothSummaryDto[]
}

@Injectable()
export class ZonesService {
  constructor(private readonly prisma: PrismaService) { }

  async createZone(expoId: string, dto: CreateZoneDto): Promise<ZoneResponseDto> {

    const existingZone = await this.prisma.showcaseZone.findFirst({
      where: {
        expoId,
        name: {
          equals: dto.name,
          mode: 'insensitive',
        },
      },
    })

    if (existingZone) {
      throw new ConflictException(`Zone with name ${dto.name} already exists`);
    }

    const zone = await this.prisma.showcaseZone.create({
      data: {
        expoId: expoId,
        name: dto.name,
        description: dto.description ?? null,
        position: dto.position ?? null,
      },
    })

    return this.toSafeZone(zone)

  }

  async getAllZonesForExpo(expoId: string): Promise<ZoneResponseDto[]> {

    const zones = await this.prisma.showcaseZone.findMany({
      where: {
        expoId,
      },
      include: {
        booths: {
          orderBy: {
            boothCode: 'asc',
          },
        },
      },
      orderBy: [
        { position: 'asc' },
        { name: 'asc' },
      ],
    })

    return zones.map((zone) => this.toSafeZone(zone))
  }

  async getZoneById(expoId: string, id: string): Promise<ZoneResponseDto> {

    const zone = await this.prisma.showcaseZone.findUnique({
      where: {
        id,
        expoId
      },
      include: {
        booths: {
          orderBy: {
            boothCode: 'asc',
          },
        },
      }
    })

    if (!zone) {
      throw new NotFoundException(`Zone with id ${id} not found`)
    }

    return this.toSafeZone(zone)

  }

  async updateZone(expoId: string, id: string, dto: UpdateZoneDto): Promise<ZoneResponseDto> {

    const existingZone = await this.prisma.showcaseZone.findFirst({
      where: {
        id,
        expoId,
      }
    })

    if (!existingZone) {
      throw new NotFoundException(`Zone with id ${id} not found`);
    }

    if (dto.name && dto.name.toLowerCase() !== existingZone.name.toLowerCase()) {

      const nameConflict = await this.prisma.showcaseZone.findFirst({
        where: {
          expoId,
          name: {
            equals: dto.name,
            mode: 'insensitive',
          },
          id: { not: id }
        },
      })

      if (nameConflict) {
        throw new ConflictException(`Zone with name ${dto.name} already exists`);
      }
    }

    const zone = await this.prisma.showcaseZone.update({
      where: {
        id,
        expoId,
      },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.position !== undefined && { position: dto.position }),
      },
      include: {
        booths: {
          orderBy: {
            boothCode: 'asc',
          },
        },
      },
    })

    return this.toSafeZone(zone)
  }

  async deleteZone(expoId: string, id: string): Promise<{ message: string }> {

    const zone = await this.prisma.showcaseZone.findUnique({
      where: {
        id,
        expoId,
      },
      include: {
        _count: { select: { booths: true } }
      }
    })

    if (!zone) {
      throw new NotFoundException(`Zone with id ${id} not found`);
    }

    if (zone._count.booths > 0) {
      throw new ConflictException(`Cannot delete zone "${zone.name}" because it contains ${zone._count.booths} booth(s). Please delete or reassign the booths first.`);
    }

    await this.prisma.showcaseZone.delete({
      where: {
        id,
        expoId,
      },
    })

    return { message: `Zone with id ${id} deleted successfully` }

  }

  private toSafeZone(zone: ZoneWithRelation): ZoneResponseDto {
    return {
      id: zone.id,
      expoId: zone.expoId,
      name: zone.name,
      description: zone.description ?? null,
      position: zone.position ?? null,
      createdAt: zone.createdAt,
      updatedAt: zone.updatedAt,
      boothCount: zone.booths?.length ?? 0,
      booths: zone.booths?.map((booth) => ({
        id: booth.id,
        boothCode: booth.boothCode,
        status: booth.status,
        sizeDescription: booth.sizeDescription,
      })) ?? []
    }
  }
}
