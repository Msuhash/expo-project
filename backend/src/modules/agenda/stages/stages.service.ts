import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';

@Injectable()
export class StagesService {
  constructor(private readonly prisma: PrismaService) {}
}
