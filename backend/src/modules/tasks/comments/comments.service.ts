import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { CommentResponseDto, CreateCommentDto } from './dto/create-comment.dto.js';
import { ExpoRole, ExpoStatus, MembershipStatus } from '../../../generated/prisma/enums.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';


interface CommentWithRelation {
  id: string;
  taskId: string;
  authorId: string;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
  author?: {
    id: string;
    username: string;
    displayName: string | null;
  };
}

const COMMENT_INCLUDE = {
  author: {
    select: {
      id: true,
      username: true,
      displayName: true,
    },
  },
} as const;

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) { }

  async createComment(expoId: string, taskId: string,userId: string, dto: CreateCommentDto): Promise<CommentResponseDto>{

    const task = await this.prisma.task.findFirst({
      where:{
        id: taskId,
        expoId,
      },
      include:{
        expo:{
          select:{
            status:true
          },
        },
      },
    });

    if(!task){
      throw new NotFoundException("Task not found in this expo")
    }

    if(task.expo.status=== ExpoStatus.Cancelled || task.expo.status === ExpoStatus.Completed){
      throw new BadRequestException('Comments cannot be added to tasks in a cancelled or completed expo')
    }

    const membership = await this.prisma.expoMembership.findUnique({
      where:{
        expoId_userId:{
          expoId,
          userId,
        },
      },
    });

    if (!membership || membership.status !== MembershipStatus.Active) {
      throw new ForbiddenException('You are not an active member of this expo')
    }

    const isElevated = membership.role === ExpoRole.Admin || membership.role === ExpoRole.Manager

    if (!isElevated && task.assigneeId !== userId && task.createdById !== userId){
      throw new ForbiddenException('Members can only comment on tasks assigned to or created by them')
    }

    //Create the comment

    const comment = await this.prisma.taskComment.create({
      data:{
        taskId,
        authorId: userId,
        comment: dto.comment,
      },
      include: COMMENT_INCLUDE,
    });

    return this.toSafeComment(comment)
  }

  async getComments(expoId: string, taskId: string): Promise<CommentResponseDto[]>{

    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        expoId,
      },
      select: {
        id:true
      },
    });

    if(!task) {
      throw new NotFoundException('Task not found in this expo')
    }

    const comments = await this.prisma.taskComment.findMany({
      where: {
        taskId,
      },
      include: COMMENT_INCLUDE,
      orderBy: {
        createdAt: 'asc',
      },
    });

    return comments.map(comment=>this.toSafeComment(comment));
  }

  async updateComment(expoId: string, taskId: string, commentId: string, userId: string, dto: UpdateCommentDto): Promise<CommentResponseDto>{

    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        expoId,
      },
      include: {
        expo: {
          select: {
            status:true
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException("Task not found in this expo")
    }

    if (task.expo.status=== ExpoStatus.Cancelled || task.expo.status === ExpoStatus.Completed){
      throw new BadRequestException('Comments cannot be updated on tasks in a cancelled or completed expo')
    }

    const membership = await this.prisma.expoMembership.findUnique({
      where: { expoId_userId: { expoId, userId } },
    });

    if (!membership || membership.status !== MembershipStatus.Active) {
      throw new ForbiddenException('You are not an active member of this expo');
    }

    const comment = await this.prisma.taskComment.findFirst({
      where: {
        id: commentId,
        taskId,
      },
    });

    if (!comment) {
      throw new NotFoundException("Comment not found in this task")
    }

    if (comment.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own comments')
    }

    const updatedComment = await this.prisma.taskComment.update({
      where: {
        id: commentId,
      },
      data: {
        ...(dto.comment !== undefined && { comment: dto.comment.trim() }),
      },
      include: COMMENT_INCLUDE,
    });

    return this.toSafeComment(updatedComment)

  }

  async deleteComment(expoId: string,taskId: string, commentId: string, userId: string): Promise<{message: string}> {

    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        expoId,
      },
      include: {
        expo: {
          select: {
            status:true
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException("Task not found in this expo")
    }

    if (
      task.expo.status === ExpoStatus.Cancelled ||
      task.expo.status === ExpoStatus.Completed
    ) {
      throw new BadRequestException(
        'Comments cannot be deleted in a cancelled or completed expo',
      );
    }

    const comment = await this.prisma.taskComment.findFirst({
      where: {
        id: commentId,
        taskId,
      },
    });

    if (!comment) {
      throw new NotFoundException("Comment not found in this task")
    }

    const membership = await this.prisma.expoMembership.findUnique({
      where: {
        expoId_userId: {
          expoId,
          userId,
        },
      },
    });

    if (!membership || membership.status !== MembershipStatus.Active) {
      throw new ForbiddenException('You are not an active member of this expo');
    }

    const isElevated =
      membership.role === ExpoRole.Admin ||
      membership.role === ExpoRole.Manager;

    if (!isElevated && comment.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.prisma.taskComment.delete({
      where: {
        id: commentId,
      },
    });

    return {message: 'Comment deleted successfully'};
    
  }

  private toSafeComment(comment: CommentWithRelation): CommentResponseDto {
    return {
      id: comment.id,
      taskId: comment.taskId,
      authorId: comment.authorId,
      comment: comment.comment,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      author: comment.author ? {
        id: comment.author.id,
        username: comment.author.username,
        displayName: comment.author.displayName || null,
      } : undefined,
    };
  }
}
