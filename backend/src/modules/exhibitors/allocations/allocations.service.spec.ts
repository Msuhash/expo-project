import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../../database/prisma.service.js';
import { AllocationsService } from './allocations.service.js';

describe('AllocationsService', () => {
  let service: AllocationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AllocationsService,
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<AllocationsService>(AllocationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
