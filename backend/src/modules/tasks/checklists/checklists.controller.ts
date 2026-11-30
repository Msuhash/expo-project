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
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ChecklistsService } from './checklists.service.js';
import {
  ChecklistItemResponseDto,
  CreateChecklistItemDto,
} from './dto/create-checklist-item.dto.js';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto.js';

@Controller('expos/:expoId/tasks/:taskId/checklists')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class ChecklistsController {
  constructor(private readonly checklistsService: ChecklistsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createChecklistItem(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateChecklistItemDto,
  ): Promise<ChecklistItemResponseDto> {
    return this.checklistsService.createChecklistItem(
      expoId,
      taskId,
      userId,
      dto,
    );
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getChecklistItems(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
  ): Promise<ChecklistItemResponseDto[]> {
    return this.checklistsService.getChecklistItems(expoId, taskId);
  }

  @Patch(':itemId')
  @HttpCode(HttpStatus.OK)
  async updateChecklistItem(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
    @Param('itemId') itemId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateChecklistItemDto,
  ): Promise<ChecklistItemResponseDto> {
    return this.checklistsService.updateChecklistItem(
      expoId,
      taskId,
      itemId,
      userId,
      dto,
    );
  }

  @Delete(':itemId')
  @HttpCode(HttpStatus.OK)
  async deleteChecklistItem(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
    @Param('itemId') itemId: string,
    @CurrentUser('userId') userId: string,
  ): Promise<{ message: string }> {
    return this.checklistsService.deleteChecklistItem(
      expoId,
      taskId,
      itemId,
      userId,
    );
  }
}
