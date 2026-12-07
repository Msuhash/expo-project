import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { CreateParticipantDto, ParticipantResponseDto, ParticipantSessionSummaryDto } from './dto/create-participant.dto.js';
import { ExpoStatus, ParticipantRole, SessionStatus } from '../../../generated/prisma/enums.js';
import { UpdateParticipantDto } from './dto/update-participant.dto.js';

interface ParticipantWithRelation {
  id: string;
  sessionId: string;
  name: string;
  organization?: string | null;
  bio?: string | null;
  participantRole: ParticipantRole;
  createdAt: Date;
  updatedAt: Date;
  session?: ParticipantSessionSummaryDto;
}

const SESSION_DATA = {
  session:{
    select:{
      id: true,
      title: true,
      description: true,
      startAt: true,
      endAt: true,
      type: true,
      status: true,
    }
  },
} as const


@Injectable()
export class ParticipantsService {
  constructor(private readonly prisma: PrismaService) {}

  private async expoAndSessionValidation(expoId: string, sessionId: string): Promise<void> {
    const session = await this.prisma.session.findFirst({
        where:{
            id:sessionId,
            expoId,
        },
        include: {
          expo:{
            select:{
              status: true,
            },
          },
        },
    });

    if(!session) {
      throw new NotFoundException('the session not found')
    }

    if(session.status !== SessionStatus.Scheduled || session.expo.status === ExpoStatus.Cancelled || 
      session.expo.status === ExpoStatus.Completed ) {
        throw new BadRequestException('the session is not scheduled or the expo is cancelled or completed')
    }
  }

  async createParticipant(expoId: string, sessionId: string, dto: CreateParticipantDto): Promise<ParticipantResponseDto>{

    await this.expoAndSessionValidation(expoId, sessionId)

    const participant = await this.prisma.sessionParticipant.create({
      data: {
        sessionId,
        name: dto.name.trim(),
        organization: dto.organization?.trim() || null,
        bio: dto.bio?.trim() || null,
        participantRole: dto.participantRole || ParticipantRole.Speaker,
      },
      include: SESSION_DATA,
    });

    return this.toSafeParticipant(participant)

  }

  async getParticipants(expoId: string, sessionId: string): Promise<ParticipantResponseDto[]>{
    
    const session = await this.prisma.session.findFirst({
        where:{
            id:sessionId,
            expoId,
        },
    });

    if(!session) {
      throw new NotFoundException('the session not found')
    }

    const participant = await this.prisma.sessionParticipant.findMany({
      where:{
        sessionId,
      },
      orderBy:{
        createdAt: 'asc',
      },
    })

    return participant.map((parti) => this.toSafeParticipant(parti))
  }

  async updateParticipant(expoId: string, sessionId: string, participantId: string, dto: UpdateParticipantDto): Promise<ParticipantResponseDto> {

    await this.expoAndSessionValidation(expoId, sessionId)

    const existingParticipant = await this.prisma.sessionParticipant.findFirst({
        where:{
            id:participantId,
            sessionId,
        },
    });

    if(!existingParticipant) {
      throw new NotFoundException('the participant not found')
    }

    const participant = await this.prisma.sessionParticipant.update({
      where:{
        id:participantId,
        sessionId,
      },
      data: {
        ...(dto.name !== undefined && {name: dto.name.trim()}),
        ...(dto.organization !== undefined && {organization: dto.organization?.trim() || null}),
        ...(dto.bio !== undefined && {bio: dto.bio?.trim() || null}),
        ...(dto.participantRole !== undefined && {participantRole: dto.participantRole}),
      },
      include: SESSION_DATA,
    })

    return this.toSafeParticipant(participant)
  }

  async deleteParticipant(expoId: string, sessionId: string, participantId: string): Promise<{message:string}> { 

    await this.expoAndSessionValidation(expoId, sessionId)

    const participant = await this.prisma.sessionParticipant.findFirst({
        where:{
            id:participantId,
            sessionId,
        },
    });

    if(!participant) {
      throw new NotFoundException('the participant not found')
    }

    await this.prisma.sessionParticipant.delete({
      where:{
        id:participantId,
        sessionId,
      },
    })

    return {message: 'the participant is deleted successfully'}
  }

  private toSafeParticipant(participant: ParticipantWithRelation): ParticipantResponseDto {
    return {
      id: participant.id,
      sessionId: participant.sessionId,
      name: participant.name,
      organization: participant.organization ?? null,
      bio: participant.bio ?? null,
      participantRole: participant.participantRole,
      createdAt: participant.createdAt,
      updatedAt: participant.updatedAt,
      session: participant.session? {
        id: participant.session.id,
        title: participant.session.title,
        description: participant.session.description ?? null,
        startAt: participant.session.startAt,
        endAt: participant.session.endAt,
        type: participant.session.type,
        status: participant.session.status,
      } : undefined,
    }
  }

}
