import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../database/prisma.service.js';
import { DiscussionsService } from './discussions.service.js';

describe('DiscussionsService', () => {
  let service: DiscussionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DiscussionsService,
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<DiscussionsService>(DiscussionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
