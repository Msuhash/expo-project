import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import {
  CreateSessionDto,
  SessionCreatorResponseDto,
  SessionParticipantResponseDto,
  SessionResponseDto,
  SessionStageResponseDto,
} from './dto/create-session.dto.js';
import {
  ExpoStatus,
  SessionStatus,
  SessionType,
} from '../../../generated/prisma/enums.js';
import { QuerySessionsDto } from './dto/query-sessions.dto.js';
import { Prisma } from '../../../generated/prisma/client.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';


interface SessionWithRelation {
  id: string;
  expoId: string;
  stageId: string;
  createdById: string;
  title: string;
  description: string | null;
  type: SessionType;
  status: SessionStatus;
  startAt: Date;
  endAt: Date;
  createdAt: Date;
  updatedAt: Date;
  stage?: SessionStageResponseDto;
  createdBy?: SessionCreatorResponseDto;
  participants?: SessionParticipantResponseDto[];
}

const SESSION_INCLUDE = {
  stage: {
    select: {
      id: true,
      expoId: true,
      name: true,
      description: true,
      capacity: true,
    },
  },
  createdBy: {
    select: {
      id: true,
      username: true,
      displayName: true,
    },
  },
  participants: {
    select: {
      id: true,
      sessionId: true,
      name: true,
      organization: true,
      participantRole: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  },
} as const;

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async createSession(
    expoId: string,
    userId: string,
    dto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);

    if (endAt <= startAt) {
      throw new BadRequestException(
        'Session end time must be after start time',
      );
    }

    const expo = await this.prisma.expo.findUnique({
      where: {
        id: expoId,
      },
      select: {
        startAt: true,
        endAt: true,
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
      throw new BadRequestException(
        'Sessions cannot be created in a cancelled or completed expo',
      );
    }

    if (startAt < expo.startAt || endAt > expo.endAt) {
      throw new BadRequestException(
        'Session time must fall within the expo start and end dates',
      );
    }

    const status = dto.status ?? SessionStatus.Scheduled;

    return this.prisma.$transaction(async (tx) => {
      const stage = await tx.stage.findFirst({
        where: {
          id: dto.stageId,
          expoId,
        },
        select: { id: true },
      });

      if (!stage) {
        throw new NotFoundException('Stage not found in this expo');
      }

      if (status === SessionStatus.Scheduled) {
        const overlappingSession = await tx.session.findFirst({
          where: {
            stageId: dto.stageId,
            status: SessionStatus.Scheduled,
            startAt: { lt: endAt },
            endAt: { gt: startAt },
          },
          select: {
            id: true,
            title: true,
          },
        });

        if (overlappingSession) {
          throw new ConflictException(
            `Stage already has a scheduled session ('${overlappingSession.title}') overlapping with this time slot`,
          );
        }
      }

      const session = await tx.session.create({
        data: {
          expoId,
          stageId: dto.stageId,
          createdById: userId,
          title: dto.title.trim(),
          description: dto.description?.trim() || null,
          type: dto.type,
          status,
          startAt,
          endAt,
        },
        include: SESSION_INCLUDE,
      });

      return this.toSafeSession(session);
    });
  }


  async getSessions(expoId: string, query?: QuerySessionsDto): Promise<SessionResponseDto[]>{
    
    const searchTerm = query?.search?.trim()
    const where: Prisma.SessionWhereInput = {
      expoId,
      ...(query?.stageId && {
        stageId: query.stageId
      }),
      ...(query?.status && {
        status: query.status
      }),
      ...(query?.type && {
        type: query.type
      }),
      ...(searchTerm && {
        OR: [
          {title: {contains: searchTerm,mode: 'insensitive',}},
          {description: {contains: searchTerm, mode: 'insensitive',}},
        ]
      })
    }

    const sessions = await this.prisma.session.findMany({
      where,
      include: SESSION_INCLUDE,
      orderBy: {
        startAt:'asc'
      },
    });

    return sessions.map((session) => this.toSafeSession(session))
  }

  async getSessionById(expoId: string, sessionId:string): Promise<SessionResponseDto> {
    
    const session = await this.prisma.session.findFirst({
      where:{
        expoId,
        id: sessionId
      },
      include: SESSION_INCLUDE
    })

    if(!session){
      throw new NotFoundException('Session not found')
    }

    return this.toSafeSession(session)
  }


  async updateSession(expoId: string, sessionId: string, dto: UpdateSessionDto): Promise<SessionResponseDto> {

    const expo = await this.prisma.expo.findUnique({
      where:{
        id: expoId,
      },
      select: {
        status: true,
        startAt:true,
        endAt:true
      },
    });

    if(!expo) {
      throw new NotFoundException("the expo is not found")
    }

    if(expo.status === ExpoStatus.Cancelled || expo.status === ExpoStatus.Completed){
      throw new BadRequestException("the session cannot be updated when the expo is cancelled or completed ")
    }

    return this.prisma.$transaction(async (tx) => {
    const session = await tx.session.findFirst({
      where: {
        id: sessionId,
        expoId,
      },
    });

    if(!session){
      throw new NotFoundException("the session is not found")
    }

    const targetStageId = dto.stageId ?? session.stageId;

    if(targetStageId && targetStageId !== session.stageId) {
      const existingStage = await tx.stage.findFirst({
        where: {
          id: targetStageId,
          expoId,
        },
      });

      if(!existingStage) {
        throw new NotFoundException("the stage you entered not found in this expo")
      }
    }

    const startAt = dto.startAt ? new Date(dto.startAt) : session.startAt;
    const endAt = dto.endAt ? new Date(dto.endAt) : session.endAt;


    if(endAt <= startAt) {
      throw new BadRequestException("the end time must be after the start time ")
    }

    if(startAt < expo.startAt || endAt > expo.endAt) {
      throw new BadRequestException("the session time must be within the expo time")
    }

    const targetStatus = dto.status ?? session.status;

    if(targetStatus === SessionStatus.Scheduled) {
      const existingSession = await tx.session.findFirst({
        where: {
          stageId: targetStageId,
          status: SessionStatus.Scheduled,
          startAt: { lt: endAt },
          endAt: { gt: startAt },
          id: { not: sessionId }
        },
      });

      if(existingSession) {
        throw new ConflictException("this stage is already occupied by another session")
      }
    }

    const updatedSession = await tx.session.update({
      where:{
        id:sessionId,
      },
      data: {
        ...(dto.stageId !== undefined && {stageId: dto.stageId}),
        ...(dto.title !== undefined && {title: dto.title.trim()}),
        ...(dto.description !== undefined && {description: dto.description?.trim() || null}),
        ...(dto.startAt !== undefined && {startAt}),
        ...(dto.endAt !== undefined && {endAt}),
        ...(dto.status !== undefined && {status: dto.status}),
        ...(dto.type !== undefined && {type: dto.type})
      },
      include: SESSION_INCLUDE,
    });

    return this.toSafeSession(updatedSession)
    })
  }

  async cancelSession(expoId: string, sessionId: string): Promise<SessionResponseDto> {
    
    const expo = await this.prisma.expo.findUnique({
      where:{
        id: expoId
      },
      select: {
        status: true,
      },
    });

    if(!expo) {
      throw new NotFoundException("the expo is not found")
    }

    if(expo.status === ExpoStatus.Cancelled || expo.status === ExpoStatus.Completed){
      throw new BadRequestException("the session cannot be cancelled when the expo is cancelled or completed")
    }

    const session = await this.prisma.session.findFirst({
      where:{
        id: sessionId,
        expoId,
      },
      select: {
        status: true,
      },
    });

    if(!session){
      throw new NotFoundException("the session is not found")
    }

    if (session.status === SessionStatus.Cancelled) {
      throw new BadRequestException('Session is already cancelled');
    }

    if (session.status === SessionStatus.Completed) {
      throw new BadRequestException('Completed sessions cannot be cancelled');
    }

    const updatedSession = await this.prisma.session.update({
      where:{
        id: sessionId,
      },
      data: {
        status: SessionStatus.Cancelled
      },
      include: SESSION_INCLUDE,
    });

    return this.toSafeSession(updatedSession)
  }



  private toSafeSession(session: SessionWithRelation): SessionResponseDto {
    return {
      id: session.id,
      expoId: session.expoId,
      stageId: session.stageId,
      createdById: session.createdById,
      title: session.title,
      description: session.description ?? null,
      type: session.type,
      status: session.status,
      startAt: session.startAt,
      endAt: session.endAt,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      stage: session.stage
        ? {
            id: session.stage.id,
            expoId: session.stage.expoId,
            name: session.stage.name,
            description: session.stage.description ?? null,
            capacity: session.stage.capacity ?? null,
          }
        : undefined,
      createdBy: session.createdBy
        ? {
            id: session.createdBy.id,
            username: session.createdBy.username,
            displayName: session.createdBy.displayName ?? null,
          }
        : undefined,
      participants: session.participants?.map((participant) => ({
        id: participant.id,
        sessionId: participant.sessionId,
        name: participant.name,
        organization: participant.organization ?? null,
        participantRole: participant.participantRole,
      })),
    };
  }
}
