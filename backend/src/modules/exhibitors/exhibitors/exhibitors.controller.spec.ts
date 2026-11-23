import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../../database/prisma.service.js';
import { ExhibitorsController } from './exhibitors.controller.js';
import { ExhibitorsService } from './exhibitors.service.js';

describe('ExhibitorsController', () => {
  let controller: ExhibitorsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ExhibitorsController],
      providers: [
        {
          provide: ExhibitorsService,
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

    controller = module.get<ExhibitorsController>(ExhibitorsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
