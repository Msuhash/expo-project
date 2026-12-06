import { Controller } from '@nestjs/common';
import { StagesService } from './stages.service.js';

@Controller('expos/:expoId/stages')
export class StagesController {
  constructor(private readonly stagesService: StagesService) {}
}
