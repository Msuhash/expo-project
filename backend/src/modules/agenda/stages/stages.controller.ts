import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoRole } from '../../../generated/prisma/enums.js';
import { CreateStageDto, StageResponseDto } from './dto/create-stage.dto.js';
import { UpdateStageDto } from './dto/update-stage.dto.js';
import { StagesService } from './stages.service.js';

@Controller('expos/:expoId/stages')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class StagesController {
  constructor(private readonly stagesService: StagesService) {}

  @Post()
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.CREATED)
  async createStage(
    @Param('expoId') expoId: string,
    @Body() dto: CreateStageDto,
  ): Promise<StageResponseDto> {
    return this.stagesService.createStage(expoId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getStages(
    @Param('expoId') expoId: string,
  ): Promise<StageResponseDto[]> {
    return this.stagesService.getStages(expoId);
  }

  @Get(':stageId')
  @HttpCode(HttpStatus.OK)
  async getStageById(
    @Param('expoId') expoId: string,
    @Param('stageId') stageId: string,
  ): Promise<StageResponseDto> {
    return this.stagesService.getStageById(expoId, stageId);
  }

  @Patch(':stageId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async updateStage(
    @Param('expoId') expoId: string,
    @Param('stageId') stageId: string,
    @Body() dto: UpdateStageDto,
  ): Promise<StageResponseDto> {
    return this.stagesService.updateStage(expoId, stageId, dto);
  }

  @Delete(':stageId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async deleteStage(
    @Param('expoId') expoId: string,
    @Param('stageId') stageId: string,
  ): Promise<{ message: string }> {
    return this.stagesService.deleteStage(expoId, stageId);
  }
}
