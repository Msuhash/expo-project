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
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ExpoAccessGuard } from '../../common/guards/expo-access.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { DiscussionsService } from './discussions.service.js';
import {
  CreateMessageDto,
  MessageResponseDto,
} from './dto/create-message.dto.js';
import { UpdateMessageDto } from './dto/update-message.dto.js';

@Controller('expos/:expoId/discussions')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class DiscussionsController {
  constructor(private readonly discussionsService: DiscussionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createMessage(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateMessageDto,
  ): Promise<MessageResponseDto> {
    return this.discussionsService.createMessage(expoId, userId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getMessages(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
  ): Promise<MessageResponseDto[]> {
    return this.discussionsService.getMessages(expoId, userId);
  }

  @Patch(':messageId')
  @HttpCode(HttpStatus.OK)
  async updateMessage(
    @Param('expoId') expoId: string,
    @Param('messageId') messageId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateMessageDto,
  ): Promise<MessageResponseDto> {
    return this.discussionsService.updateMessage(
      expoId,
      messageId,
      userId,
      dto,
    );
  }

  @Delete(':messageId')
  @HttpCode(HttpStatus.OK)
  async deleteMessage(
    @Param('expoId') expoId: string,
    @Param('messageId') messageId: string,
    @CurrentUser('userId') userId: string,
  ): Promise<{ message: string }> {
    return this.discussionsService.deleteMessage(expoId, messageId, userId);
  }
}
