import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, HttpStatus, HttpCode } from '@nestjs/common';
import { CommentsService } from './comments.service.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { CommentResponseDto, CreateCommentDto } from './dto/create-comment.dto.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';

@Controller('expos/:expoId/tasks/:taskId/comments')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createComment(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    return this.commentsService.createComment(expoId, taskId, userId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getComments(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
  ): Promise<CommentResponseDto[]> {
    return this.commentsService.getComments(expoId, taskId);
  }

  @Patch(':commentId')
  @HttpCode(HttpStatus.OK)
  async updateComment(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
    @Param('commentId') commentId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateCommentDto,
  ): Promise<CommentResponseDto> {
    return this.commentsService.updateComment(expoId, taskId, commentId, userId, dto);
  }

  @Delete(':commentId')
  @HttpCode(HttpStatus.OK)
  async deleteComment(
    @Param('expoId') expoId: string,
    @Param('taskId') taskId: string,
    @Param('commentId') commentId: string,
    @CurrentUser('userId') userId: string,
  ): Promise<{message: string}> {
    return this.commentsService.deleteComment(expoId, taskId, commentId, userId);
  }
}
