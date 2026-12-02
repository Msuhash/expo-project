import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import {
  CreateMessageDto,
  MessageResponseDto,
} from './dto/create-message.dto.js';
import {
  ExpoRole,
  ExpoStatus,
  MembershipStatus,
} from '../../generated/prisma/enums.js';
import { UpdateMessageDto } from './dto/update-message.dto.js';

interface MessageWithRelation {
  id: string;
  expoId: string;
  senderId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  sender?: {
    id: string;
    username: string;
    displayName: string | null;
  };
}

const MESSAGE_INCLUDE = {
  sender: {
    select: {
      id: true,
      username: true,
      displayName: true,
    },
  },
} as const;

@Injectable()
export class DiscussionsService {
  constructor(private readonly prisma: PrismaService) {}

  async createMessage(
    expoId: string,
    userId: string,
    dto: CreateMessageDto,
  ): Promise<MessageResponseDto> {
    await this.verifyExpoAccess(expoId, userId, 'sent');

    const content = dto.content.trim();
    if (!content) {
      throw new BadRequestException('Message content cannot be empty');
    }

    const message = await this.prisma.discussionMessage.create({
      data: {
        expoId,
        senderId: userId,
        content,
      },
      include: MESSAGE_INCLUDE,
    });

    return this.toSafeMessage(message);
  }

  async getMessages(
    expoId: string,
    userId: string,
  ): Promise<MessageResponseDto[]> {
    await this.verifyExpoAccess(expoId, userId);

    const messages = await this.prisma.discussionMessage.findMany({
      where: { expoId },
      include: MESSAGE_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });

    return messages.map((message) => this.toSafeMessage(message));
  }

  async updateMessage(
    expoId: string,
    messageId: string,
    userId: string,
    dto: UpdateMessageDto,
  ): Promise<MessageResponseDto> {
    await this.verifyExpoAccess(expoId, userId, 'updated');

    const existing = await this.prisma.discussionMessage.findFirst({
      where: {
        id: messageId,
        expoId,
      },
    });

    if (!existing) {
      throw new NotFoundException('Message not found in this expo');
    }

    if (existing.senderId !== userId) {
      throw new ForbiddenException('You can only edit your own messages');
    }

    if (dto.content === undefined) {
      throw new BadRequestException('Message content is required');
    }

    const content = dto.content.trim();
    if (!content) {
      throw new BadRequestException('Message content cannot be empty');
    }

    const message = await this.prisma.discussionMessage.update({
      where: { id: messageId },
      data: { content },
      include: MESSAGE_INCLUDE,
    });

    return this.toSafeMessage(message);
  }

  async deleteMessage(
    expoId: string,
    messageId: string,
    userId: string,
  ): Promise<{ message: string }> {
    const membership = await this.verifyExpoAccess(expoId, userId, 'deleted');

    const existing = await this.prisma.discussionMessage.findFirst({
      where: {
        id: messageId,
        expoId,
      },
    });

    if (!existing) {
      throw new NotFoundException('Message not found in this expo');
    }

    const isElevated =
      membership.role === ExpoRole.Admin ||
      membership.role === ExpoRole.Manager;

    if (!isElevated && existing.senderId !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    await this.prisma.discussionMessage.delete({
      where: { id: messageId },
    });

    return { message: 'Message deleted successfully' };
  }

  /** Verifies expo existence, optional write-status lock, and active membership. */
  private async verifyExpoAccess(
    expoId: string,
    userId: string,
    writeAction?: 'sent' | 'updated' | 'deleted',
  ) {
    const expo = await this.prisma.expo.findUnique({
      where: { id: expoId },
      select: { status: true },
    });

    if (!expo) {
      throw new NotFoundException('Expo not found');
    }

    if (
      writeAction &&
      (expo.status === ExpoStatus.Cancelled ||
        expo.status === ExpoStatus.Completed)
    ) {
      throw new BadRequestException(
        `Messages cannot be ${writeAction} in a cancelled or completed expo`,
      );
    }

    const membership = await this.prisma.expoMembership.findUnique({
      where: {
        expoId_userId: { expoId, userId },
      },
    });

    if (!membership || membership.status !== MembershipStatus.Active) {
      throw new ForbiddenException('You are not an active member of this expo');
    }

    return membership;
  }

  private toSafeMessage(message: MessageWithRelation): MessageResponseDto {
    return {
      id: message.id,
      expoId: message.expoId,
      senderId: message.senderId,
      content: message.content,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
      sender: message.sender
        ? {
            id: message.sender.id,
            username: message.sender.username,
            displayName: message.sender.displayName ?? null,
          }
        : undefined,
    };
  }
}
