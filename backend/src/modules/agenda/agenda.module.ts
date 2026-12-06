import { Module } from '@nestjs/common';
import { StagesController } from './stages/stages.controller.js';
import { StagesService } from './stages/stages.service.js';
import { SessionsController } from './sessions/sessions.controller.js';
import { SessionsService } from './sessions/sessions.service.js';
import { ParticipantsController } from './participants/participants.controller.js';
import { ParticipantsService } from './participants/participants.service.js';

@Module({
  controllers: [
    StagesController,
    SessionsController,
    ParticipantsController,
  ],
  providers: [StagesService, SessionsService, ParticipantsService],
  exports: [StagesService, SessionsService, ParticipantsService],
})
export class AgendaModule {}
