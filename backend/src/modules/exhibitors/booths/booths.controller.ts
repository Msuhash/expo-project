import { Controller, UseGuards, Post, Get, Body, Param, Delete, Patch, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { BoothsService } from './booths.service.js';
import { BoothResponseDto, CreateBoothDto } from './dto/create-booth.dto.js';
import { UpdateBoothDto } from './dto/update-booth.dto.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { ExpoRole } from '../../../generated/prisma/enums.js';

@Controller('expos/:expoId/booths')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class BoothsController {
  constructor(private readonly boothsService: BoothsService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createBooth(
    @Param('expoId') expoId: string,
    @Body() dto: CreateBoothDto,
  ): Promise<BoothResponseDto> {
    return this.boothsService.createBooth(expoId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllBooths(
    @Param('expoId') expoId: string,
    @Query('zoneId') zoneId?: string,
  ): Promise<BoothResponseDto[]> {
    return this.boothsService.getBooths(expoId, zoneId);
  }

  @Get(':boothId')
  @HttpCode(HttpStatus.OK)
  async getBoothById(
    @Param('expoId') expoId: string,
    @Param('boothId') boothId: string,
  ): Promise<BoothResponseDto> {
    return this.boothsService.getBoothById(expoId, boothId);
  }

  @Patch(':boothId')
  @HttpCode(HttpStatus.OK)
  async updateBooth(
    @Param('expoId') expoId: string,
    @Param('boothId') boothId: string,
    @Body() dto: UpdateBoothDto,
  ): Promise<BoothResponseDto> {
    return this.boothsService.updateBooth(expoId, boothId, dto);
  }

  @Delete(':boothId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async deleteBooth(
    @Param('expoId') expoId: string,
    @Param('boothId') boothId: string,
  ): Promise<{ message: string }> {
    return this.boothsService.deleteBooth(expoId, boothId);
  }
}
