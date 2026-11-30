import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { CreateTaskDto, TaskResponseDto } from './dto/create-task.dto.js';
import { ExpoRole, ExpoStatus, MembershipStatus, TaskPriority, TaskStatus } from '../../../generated/prisma/enums.js';
import { QueryTasksDto } from './dto/query-tasks.dto.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

interface TaskWithRelation {
  id: string;
  expoId: string;
  createdById: string;
  assigneeId: string;
  title: string;
  description?: string | null;
  deadline?: Date | null;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
  expo?: {
    id: string;
    name: string;
    status: ExpoStatus;
  } | null;
  assignee: {
    id: string;
    username: string;
    displayName?: string | null;
  };
  createdBy?: {
    id: string;
    username: string;
    displayName?: string | null;
  } | null;
  checklistItems?: {
    id: string;
    title: string;
    isCompleted: boolean;
    position: number;
  }[] | null;
  comments?: {
    id: string;
    comment: string;
    createdAt: Date;
    authorId: string;
    author?: {
      id: string;
      username: string;
      displayName?: string | null;
    } | null;
  }[] | null;
}

const TASK_INCLUDE = {
  expo: {
    select: { id: true, name: true, status: true },
  },
  assignee: {
    select: { id: true, username: true, displayName: true },
  },
  createdBy: {
    select: { id: true, username: true, displayName: true },
  },
  checklistItems: {
    orderBy: { position: 'asc' as const },
    select: { id: true, title: true, isCompleted: true, position: true },
  },
  comments: {
    orderBy: { createdAt: 'asc' as const },
    select: {
      id: true,
      comment: true,
      createdAt: true,
      authorId: true,
      author: {
        select: { id: true, username: true, displayName: true },
      },
    },
  },
} as const;

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async createTask(
    expoId: string,
    userId: string,
    dto: CreateTaskDto,
  ): Promise<TaskResponseDto> {
    const expo = await this.prisma.expo.findUnique({
      where: {
        id: expoId,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!expo) {
      throw new NotFoundException('Expo not found');
    }

    if (
      expo.status === ExpoStatus.Cancelled ||
      expo.status === ExpoStatus.Completed
    ) {
      throw new BadRequestException('The task can be created only in an active expo');
    }

    const membership = await this.prisma.expoMembership.findUnique({
      where: {
        expoId_userId: {
          expoId,
          userId: dto.assigneeId,
        },
      },
    });

    if (!membership) {
      throw new NotFoundException('The assignee does not have a membership in this expo');
    }

    if (membership.status !== MembershipStatus.Active) {
      throw new BadRequestException('The assignee is not active in this expo');
    }

    const task = await this.prisma.task.create({
      data: {
        expoId,
        createdById: userId,
        assigneeId: dto.assigneeId,
        title: dto.title,
        description: dto.description ?? null,
        deadline: dto.deadline ?? null,
        priority: dto.priority ?? TaskPriority.Medium,
        status: dto.status ?? TaskStatus.ToDo,
      },
      include: TASK_INCLUDE,
    });

    return this.toSafeTask(task);
  }

  async getAllTasks(expoId: string, query?: QueryTasksDto): Promise<TaskResponseDto[]> {
    const searchTerm = query?.search?.trim();

    const where: Prisma.TaskWhereInput = {
      expoId,
      ...(query?.status && { status: query.status }),
      ...(query?.priority && { priority: query.priority }),
      ...(query?.assigneeId && { assigneeId: query.assigneeId }),
      ...(query?.createdById && { createdById: query.createdById }),
      ...(searchTerm && {
        OR: [
          { title: { contains: searchTerm, mode: 'insensitive' } },
          { description: { contains: searchTerm, mode: 'insensitive' } },
        ],
      }),
    };

    const tasks = await this.prisma.task.findMany({
      where,
      include: TASK_INCLUDE,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return tasks.map((task) => this.toSafeTask(task));
  }

  async getTaskById(expoId: string, id: string): Promise<TaskResponseDto> {
    const task = await this.prisma.task.findFirst({
      where: {
        expoId,
        id,
      },
      include: TASK_INCLUDE,
    });

    if (!task) {
      throw new NotFoundException('Task not found in this expo');
    }

    return this.toSafeTask(task);
  }
  
  // get tasks assigned to the logged-in user (Accessible to Member, Manager, Admin)
  async getMyTasks(
    expoId: string,
    userId: string,
    query?: QueryTasksDto,
  ): Promise<TaskResponseDto[]> {
    return this.getAllTasks(expoId, { ...query, assigneeId: userId });
  }
  
  // get all tasks created by the logged-in user (For Admins and Managers)
  async getMyCreatedTasks(
    expoId: string,
    userId: string,
    query?: QueryTasksDto,
  ): Promise<TaskResponseDto[]> {
    return this.getAllTasks(expoId, { ...query, createdById: userId });
  }

  async updateTask(expoId: string, userId: string, id: string, dto: UpdateTaskDto): Promise<TaskResponseDto> {

    const task = await this.prisma.task.findFirst({
      where: {
        expoId,
        id,
      },
      include: {
        expo: {
          select: {
            status: true,
          },
        },
      },
    });

    if(!task){
      throw new NotFoundException('The task was not found')
    }

    if (task.expo.status === ExpoStatus.Cancelled || task.expo.status === ExpoStatus.Completed) {
      throw new BadRequestException("You can't update a task in a cancelled or completed expo")
    }

    // 3. Authorization check (Members can only update their own tasks)
    const callerMembership = await this.prisma.expoMembership.findUnique({
      where: { expoId_userId: { expoId, userId } },
    });
    if (!callerMembership || callerMembership.status !== MembershipStatus.Active) {
      throw new BadRequestException('You are not an active member of this expo');
    }
    const isElevated =
    callerMembership.role === ExpoRole.Admin || callerMembership.role === ExpoRole.Manager;
    if (!isElevated && task.assigneeId !== userId) {
      throw new BadRequestException('Members can only update tasks assigned to them');
    }

    if (dto.assigneeId && dto.assigneeId !== task.assigneeId) {

      if (!isElevated) {
        throw new BadRequestException('Only admins and managers can change the assignee');
      }

      const membership = await this.prisma.expoMembership.findUnique({
        where: {
          expoId_userId: {
            expoId,
            userId: dto.assigneeId,
          },
        },
      });
      if (!membership) {
        throw new NotFoundException('The assignee does not have a membership in this expo');
      }
      if (membership.status !== MembershipStatus.Active) {
        throw new BadRequestException('The assignee is not active in this expo');
      }
    }

    const updateTask = await this.prisma.task.update({
      where: {
        id, 
        expoId,
      },
      data: {
        ...(dto.assigneeId && {assigneeId: dto.assigneeId}),
        ...(dto.title && {title: dto.title}),
        ...(dto.description !== undefined && {description: dto.description}),
        ...(dto.deadline !== undefined && {deadline: dto.deadline}),
        ...(dto.priority && {priority: dto.priority}),
        ...(dto.status && {status: dto.status}),
      },
      include: TASK_INCLUDE,
    })

    return this.toSafeTask(updateTask);
  }

  async deleteTask(expoId: string, id: string): Promise<{message: string}> {

    const task = await this.prisma.task.findFirst({
      where: {
        expoId,
        id,
      },
      include: {
        expo: {
          select: {
            status: true,
          },
        },
      },
    });

    if(!task){
      throw new NotFoundException('The task was not found')
    }

    if (task.expo.status === ExpoStatus.Cancelled || task.expo.status === ExpoStatus.Completed) {
      throw new BadRequestException("You can't delete a task in a cancelled or completed expo")
    }

    await this.prisma.task.delete({
      where: {
        id,
        expoId,
      },
    });

    return {message: 'Task deleted successfully'}
  }

  private toSafeTask(task: TaskWithRelation): TaskResponseDto {
    return {
      id: task.id,
      expoId: task.expoId,
      createdById: task.createdById,
      assigneeId: task.assigneeId,
      title: task.title,
      description: task.description ?? null,
      deadline: task.deadline ?? null,
      priority: task.priority,
      status: task.status,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      expo: task.expo
        ? {
            id: task.expo.id,
            name: task.expo.name,
            status: task.expo.status,
          }
        : undefined,
      assignee: {
        id: task.assignee.id,
        username: task.assignee.username,
        displayName: task.assignee.displayName ?? null,
      },
      createdBy: task.createdBy
        ? {
            id: task.createdBy.id,
            username: task.createdBy.username,
            displayName: task.createdBy.displayName ?? null,
          }
        : undefined,
      checklistItems: task.checklistItems
        ? task.checklistItems.map((item) => ({
            id: item.id,
            title: item.title,
            isCompleted: item.isCompleted,
            position: item.position,
          }))
        : undefined,
      comments: task.comments
        ? task.comments.map((comment) => ({
            id: comment.id,
            comment: comment.comment,
            createdAt: comment.createdAt,
            authorId: comment.authorId,
            author: comment.author
              ? {
                  id: comment.author.id,
                  username: comment.author.username,
                  displayName: comment.author.displayName ?? null,
                }
              : undefined,
          }))
        : undefined,
    };
  }
}
