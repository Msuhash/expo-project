import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import {
  ChecklistItemResponseDto,
  CreateChecklistItemDto,
} from './dto/create-checklist-item.dto.js';
import {
  ExpoRole,
  ExpoStatus,
  MembershipStatus,
  TaskStatus,
} from '../../../generated/prisma/enums.js';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto.js';

interface ChecklistItemWithRelation {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
  completedById: string | null;
  completedAt: Date | null;
  completedBy?: {
    id: string;
    username: string;
    displayName?: string | null;
  } | null;
}

const CHECKLIST_INCLUDE = {
  completedBy: {
    select: {
      id: true,
      username: true,
      displayName: true,
    },
  },
} as const;

@Injectable()
export class ChecklistsService {
  constructor(private readonly prisma: PrismaService) {}

  async createChecklistItem(
    expoId: string,
    taskId: string,
    userId: string,
    dto: CreateChecklistItemDto,
  ): Promise<ChecklistItemResponseDto> {
    // 1. Verify task belongs to this expo and fetch expo status & assignee
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        expoId,
      },
      include: {
        expo: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found in this expo');
    }

    // 2. Verify expo is active
    if (
      task.expo.status === ExpoStatus.Cancelled ||
      task.expo.status === ExpoStatus.Completed
    ) {
      throw new BadRequestException(
        "You can't add checklist items in a cancelled or completed expo",
      );
    }

    // 3. Verify task is not already completed
    if (task.status === TaskStatus.Completed) {
      throw new BadRequestException(
        'Checklist items cannot be added to a completed task',
      );
    }

    // 4. Verify caller authorization (Assignee, Admin, or Manager)
    const callerMembership = await this.prisma.expoMembership.findUnique({
      where: {
        expoId_userId: {
          expoId,
          userId,
        },
      },
    });

    if (!callerMembership || callerMembership.status !== MembershipStatus.Active) {
      throw new BadRequestException('You are not an active member of this expo');
    }

    const isElevated =
      callerMembership.role === ExpoRole.Admin ||
      callerMembership.role === ExpoRole.Manager;

    if (!isElevated && task.assigneeId !== userId) {
      throw new BadRequestException(
        'Members can only add checklist items to tasks assigned to them',
      );
    }

    // 5. Automatically compute next position if not specified (places item at the end of the list)
    let position = dto.position;
    if (position === undefined) {
      const lastItem = await this.prisma.taskChecklistItem.findFirst({
        where: { taskId },
        orderBy: { position: 'desc' },
        select: { position: true },
      });
      position = lastItem ? lastItem.position + 1 : 0;
    }

    // 6. Create checklist item
    const checklistItem = await this.prisma.taskChecklistItem.create({
      data: {
        taskId,
        title: dto.title,
        position,
        isCompleted: false,
      },
      include: CHECKLIST_INCLUDE,
    });

    return this.toSafeChecklistItem(checklistItem);
  }

  async updateChecklistItem(expoId: string, taskId: string, itemId: string, userId: string, dto: UpdateChecklistItemDto): Promise<ChecklistItemResponseDto>{
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        expoId,
      },
      include: {
        expo: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found in this expo');
    }

    // 2. Verify expo is active
    if (
      task.expo.status === ExpoStatus.Cancelled ||
      task.expo.status === ExpoStatus.Completed
    ) {
      throw new BadRequestException(
        "You can't update checklist items in a cancelled or completed expo",
      );
    }

    // 3. Verify task is not already completed
    if (task.status === TaskStatus.Completed) {
      throw new BadRequestException(
        'Checklist items cannot be updated on a completed task',
      );
    }

    const checklistItem = await this.prisma.taskChecklistItem.findFirst({
      where: {
        id: itemId,
        taskId,
      },
    });

    if (!checklistItem) {
      throw new NotFoundException('Checklist item not found');
    }

    // 4. Verify caller authorization (Assignee, Admin, or Manager)
    const callerMembership = await this.prisma.expoMembership.findUnique({
      where: {
        expoId_userId: {
          expoId,
          userId,
        },
      },
    });

    if (!callerMembership || callerMembership.status !== MembershipStatus.Active) {
      throw new BadRequestException('You are not an active member of this expo');
    }

    const isElevated =
      callerMembership.role === ExpoRole.Admin ||
      callerMembership.role === ExpoRole.Manager;

    if (!isElevated && task.assigneeId !== userId) {
      throw new BadRequestException(
        'Members can only update checklist items on tasks assigned to them',
      );
    }

    const updatedChecklistItem = await this.prisma.$transaction(async (tx) => {
      // If position changed, shift intervening items to prevent duplicate positions
      if (dto.position !== undefined && dto.position !== checklistItem.position) {
        const oldPos = checklistItem.position;
        const newPos = dto.position;

        if (newPos > oldPos) {
          // Moving down: shift items between (oldPos, newPos] up by 1 (decrement)
          await tx.taskChecklistItem.updateMany({
            where: {
              taskId,
              position: { gt: oldPos, lte: newPos },
            },
            data: {
              position: { decrement: 1 },
            },
          });
        } else {
          // Moving up: shift items between [newPos, oldPos) down by 1 (increment)
          await tx.taskChecklistItem.updateMany({
            where: {
              taskId,
              position: { gte: newPos, lt: oldPos },
            },
            data: {
              position: { increment: 1 },
            },
          });
        }
      }

      return tx.taskChecklistItem.update({
        where: {
          id: itemId,
        },
        data: {
          ...(dto.title && { title: dto.title }),
          ...(dto.position !== undefined && { position: dto.position }),
          ...(dto.isCompleted === true && {
            isCompleted: true,
            completedById: userId,
            completedAt: new Date(),
          }),
          ...(dto.isCompleted === false && {
            isCompleted: false,
            completedById: null,
            completedAt: null,
          }),
        },
        include: CHECKLIST_INCLUDE,
      });
    });

    return this.toSafeChecklistItem(updatedChecklistItem);

  }

  async getChecklistItems(expoId: string, taskId: string): Promise<ChecklistItemResponseDto[]> {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, expoId },
    });

    if (!task) {
      throw new NotFoundException('Task not found in this expo');
    }

    const items = await this.prisma.taskChecklistItem.findMany({
      where: { taskId },
      orderBy: { position: 'asc' },
      include: CHECKLIST_INCLUDE,
    });

    return items.map((item) => this.toSafeChecklistItem(item));
  }

  async deleteChecklistItem(expoId: string, taskId: string, itemId: string, userId: string): Promise<{message: string}>{
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        expoId,
      },
      include: {
        expo: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found in this expo');
    }

    // 2. Verify expo is active
    if (
      task.expo.status === ExpoStatus.Cancelled ||
      task.expo.status === ExpoStatus.Completed
    ) {
      throw new BadRequestException(
        "You can't delete checklist items in a cancelled or completed expo",
      );
    }

    // 3. Verify task is not already completed
    if (task.status === TaskStatus.Completed) {
      throw new BadRequestException(
        'Checklist items cannot be deleted from a completed task',
      );
    }

    // 4. Verify caller authorization (Assignee, Admin, or Manager)
    const callerMembership = await this.prisma.expoMembership.findUnique({
      where: {
        expoId_userId: {
          expoId,
          userId,
        },
      },
    });

    if (!callerMembership || callerMembership.status !== MembershipStatus.Active) {
      throw new BadRequestException('You are not an active member of this expo');
    }

    const isElevated =
      callerMembership.role === ExpoRole.Admin ||
      callerMembership.role === ExpoRole.Manager;

    if (!isElevated && task.assigneeId !== userId) {
      throw new BadRequestException(
        'Members can only delete checklist items from tasks assigned to them',
      );
    }

    await this.prisma.$transaction(async (tx) => {

      const checklistItem = await tx.taskChecklistItem.findFirst({
        where: {
          id: itemId,
          taskId,
        },
      });

      if (!checklistItem) {
        throw new NotFoundException('Checklist item not found');
      }

      const oldPosition = checklistItem.position;

      await tx.taskChecklistItem.updateMany({
        where: {
          taskId,
          position: { gt: oldPosition },
        },
        data: {
          position: { decrement: 1 },
        },
      });

      await tx.taskChecklistItem.delete({
        where: {
          id: itemId,
        },
      });
      
    })

    return {message: "Checklist item deleted successfully"};

  }



  private toSafeChecklistItem(
    item: ChecklistItemWithRelation,
  ): ChecklistItemResponseDto {
    return {
      id: item.id,
      taskId: item.taskId,
      title: item.title,
      isCompleted: item.isCompleted,
      position: item.position,
      completedById: item.completedById ?? null,
      completedAt: item.completedAt ?? null,
      completedBy: item.completedBy
        ? {
            id: item.completedBy.id,
            username: item.completedBy.username,
            displayName: item.completedBy.displayName ?? null,
          }
        : null,
    };
  }
}
