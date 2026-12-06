import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { RegistrationsService } from './registrations.service.js';
import {
  CreateRegistrationDto,
  PublicExpoRegistrationInfoDto,
  RegistrationResponseDto,
} from './dto/create-registration.dto.js';

@Controller('public/expos/:slug/registrations')
export class PublicRegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getPublicExpoInfo(
    @Param('slug') slug: string,
  ): Promise<PublicExpoRegistrationInfoDto> {
    return this.registrationsService.getPublicExpoInfo(slug);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPublicRegistration(
    @Param('slug') slug: string,
    @Body() dto: CreateRegistrationDto,
  ): Promise<RegistrationResponseDto> {
    return this.registrationsService.createPublicRegistration(slug, dto);
  }
}
