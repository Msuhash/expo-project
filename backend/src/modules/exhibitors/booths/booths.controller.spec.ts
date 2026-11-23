import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../../database/prisma.service.js';
import { BoothsController } from './booths.controller.js';
import { BoothsService } from './booths.service.js';

describe('BoothsController', () => {
  let controller: BoothsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BoothsController],
      providers: [
        {
          provide: BoothsService,
          useValue: {},
        },
        {
          provide: JwtService,
          useValue: {},
        },
        {
          provide: ConfigService,
          useValue: {},
        },
        {
          provide: PrismaService,
          useValue: {},
        },
        Reflector,
      ],
    }).compile();

    controller = module.get<BoothsController>(BoothsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
