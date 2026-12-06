import { Test, TestingModule } from '@nestjs/testing';
import { PublicRegistrationsController } from './public-registrations.controller.js';
import { RegistrationsService } from './registrations.service.js';

describe('PublicRegistrationsController', () => {
  let controller: PublicRegistrationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicRegistrationsController],
      providers: [
        {
          provide: RegistrationsService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<PublicRegistrationsController>(
      PublicRegistrationsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
