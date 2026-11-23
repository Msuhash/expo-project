import { Controller, HttpCode, HttpStatus, UseGuards, Post, Patch, Get, Delete, Param, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { ExhibitorsService } from './exhibitors.service.js';
import { CreateExhibitorDto, ExhibitorResponseDto } from './dto/create-exhibitor.dto.js';
import { UpdateExhibitorDto } from './dto/update-exhibitor.dto.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { ExpoRole } from '../../../generated/prisma/enums.js';

@Controller('expos/:expoId/exhibitors')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class ExhibitorsController {
  constructor(private readonly exhibitorsService: ExhibitorsService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createExhibitor(
    @Param('expoId') expoId: string,
    @Body() dto: CreateExhibitorDto
  ): Promise<ExhibitorResponseDto> {

    return this.exhibitorsService.createExhibitor(expoId, dto);

  }

  @Patch(':exhibitorId')
  @HttpCode(HttpStatus.OK)
  async updateExhibitor(
    @Param('expoId') expoId: string,
    @Param('exhibitorId') exhibitorId: string,
    @Body() dto: UpdateExhibitorDto
  ): Promise<ExhibitorResponseDto> {
    return this.exhibitorsService.updateExhibitor(expoId, exhibitorId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllExhibitors(
    @Param('expoId') expoId: string
  ): Promise<ExhibitorResponseDto[]> {
    return this.exhibitorsService.getExhibitors(expoId);
  }

  @Get(':exhibitorId')
  @HttpCode(HttpStatus.OK)
  async getExhibitorById(
    @Param('expoId') expoId: string,
    @Param('exhibitorId') exhibitorId: string
  ): Promise<ExhibitorResponseDto> {
    return this.exhibitorsService.getExhibitorById(expoId, exhibitorId);
  }

  @Delete(':exhibitorId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async deleteExhibitor(
    @Param('expoId') expoId: string,
    @Param('exhibitorId') exhibitorId: string
  ): Promise<{ message: string }> {
    return this.exhibitorsService.deleteExhibitor(expoId, exhibitorId);
  }

}
