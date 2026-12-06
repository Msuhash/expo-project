import { Controller } from '@nestjs/common';
import { SessionsService } from './sessions.service.js';

@Controller('expos/:expoId/sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}
}
