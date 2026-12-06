import { Controller } from '@nestjs/common';
import { ParticipantsService } from './participants.service.js';

@Controller('expos/:expoId/sessions/:sessionId/participants')
export class ParticipantsController {
  constructor(private readonly participantsService: ParticipantsService) {}
}
