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
import {
  CreateParticipantDto,
  ParticipantResponseDto,
} from './dto/create-participant.dto.js';
import { UpdateParticipantDto } from './dto/update-participant.dto.js';
import { ParticipantsService } from './participants.service.js';

@Controller('expos/:expoId/sessions/:sessionId/participants')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class ParticipantsController {
  constructor(private readonly participantsService: ParticipantsService) {}

  @Post()
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.CREATED)
  async createParticipant(
    @Param('expoId') expoId: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: CreateParticipantDto,
  ): Promise<ParticipantResponseDto> {
    return this.participantsService.createParticipant(expoId, sessionId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getParticipants(
    @Param('expoId') expoId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<ParticipantResponseDto[]> {
    return this.participantsService.getParticipants(expoId, sessionId);
  }

  @Patch(':participantId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async updateParticipant(
    @Param('expoId') expoId: string,
    @Param('sessionId') sessionId: string,
    @Param('participantId') participantId: string,
    @Body() dto: UpdateParticipantDto,
  ): Promise<ParticipantResponseDto> {
    return this.participantsService.updateParticipant(
      expoId,
      sessionId,
      participantId,
      dto,
    );
  }

  @Delete(':participantId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async deleteParticipant(
    @Param('expoId') expoId: string,
    @Param('sessionId') sessionId: string,
    @Param('participantId') participantId: string,
  ): Promise<{ message: string }> {
    return this.participantsService.deleteParticipant(
      expoId,
      sessionId,
      participantId,
    );
  }
}
