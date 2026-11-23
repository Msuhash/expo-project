import { Controller, HttpStatus, UseGuards, HttpCode, Param, Body, Post, Get, Patch, Delete } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { ZonesService } from './zones.service.js';
import { CreateZoneDto, ZoneResponseDto } from './dto/create-zone.dto.js';
import { UpdateZoneDto } from './dto/update-zone.dto.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { ExpoRole } from '../../../generated/prisma/enums.js';

@Controller('expos/:expoId/zones')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) { }

  @Post()
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.CREATED)
  async createZone(
    @Param('expoId') expoId: string,
    @Body() dto: CreateZoneDto,
  ): Promise<ZoneResponseDto> {
    return this.zonesService.createZone(expoId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllZones(
    @Param('expoId') expoId: string,
  ): Promise<ZoneResponseDto[]> {
    return this.zonesService.getAllZonesForExpo(expoId);
  }

  @Get(':zoneId')
  @HttpCode(HttpStatus.OK)
  async getZone(
    @Param('expoId') expoId: string,
    @Param('zoneId') zoneId: string,
  ): Promise<ZoneResponseDto> {
    return this.zonesService.getZoneById(expoId, zoneId);
  }

  @Patch(':zoneId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async updateZone(
    @Param('expoId') expoId: string,
    @Param('zoneId') zoneId: string,
    @Body() dto: UpdateZoneDto,
  ): Promise<ZoneResponseDto> {
    return this.zonesService.updateZone(expoId, zoneId, dto);
  }

  @Delete(':zoneId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async deleteZone(
    @Param('expoId') expoId: string,
    @Param('zoneId') zoneId: string,
  ): Promise<{ message: string }> {
    return this.zonesService.deleteZone(expoId, zoneId);
  }
}
