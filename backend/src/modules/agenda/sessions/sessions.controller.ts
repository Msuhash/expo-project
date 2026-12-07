import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoRole } from '../../../generated/prisma/enums.js';
import { CreateSessionDto, SessionResponseDto } from './dto/create-session.dto.js';
import { QuerySessionsDto } from './dto/query-sessions.dto.js';
import { UpdateSessionDto } from './dto/update-session.dto.js';
import { SessionsService } from './sessions.service.js';

@Controller('expos/:expoId/sessions')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post()
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.CREATED)
  async createSession(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionsService.createSession(expoId, userId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getSessions(
    @Param('expoId') expoId: string,
    @Query() query: QuerySessionsDto,
  ): Promise<SessionResponseDto[]> {
    return this.sessionsService.getSessions(expoId, query);
  }

  @Get(':sessionId')
  @HttpCode(HttpStatus.OK)
  async getSessionById(
    @Param('expoId') expoId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<SessionResponseDto> {
    return this.sessionsService.getSessionById(expoId, sessionId);
  }

  @Patch(':sessionId')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async updateSession(
    @Param('expoId') expoId: string,
    @Param('sessionId') sessionId: string,
    @Body() dto: UpdateSessionDto,
  ): Promise<SessionResponseDto> {
    return this.sessionsService.updateSession(expoId, sessionId, dto);
  }

  @Patch(':sessionId/cancel')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async cancelSession(
    @Param('expoId') expoId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<SessionResponseDto> {
    return this.sessionsService.cancelSession(expoId, sessionId);
  }
}
