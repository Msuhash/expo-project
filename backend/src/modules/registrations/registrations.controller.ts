import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ExpoAccessGuard } from '../../common/guards/expo-access.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ExpoRole } from '../../generated/prisma/enums.js';
import { RegistrationResponseDto } from './dto/create-registration.dto.js';
import { QueryRegistrationsDto } from './dto/query-registrations.dto.js';
import { UpdateAttendanceDto } from './dto/update-attendance.dto.js';
import { RegistrationsService } from './registrations.service.js';

@Controller('expos/:expoId/registrations')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getRegistrations(
    @Param('expoId') expoId: string,
    @Query() query: QueryRegistrationsDto,
  ): Promise<RegistrationResponseDto[]> {
    return this.registrationsService.getRegistrations(expoId, query);
  }

  @Get(':registrationId')
  @HttpCode(HttpStatus.OK)
  async getRegistrationById(
    @Param('expoId') expoId: string,
    @Param('registrationId') registrationId: string,
  ): Promise<RegistrationResponseDto> {
    return this.registrationsService.getRegistrationById(
      expoId,
      registrationId,
    );
  }

  @Patch(':registrationId/cancel')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async cancelRegistration(
    @Param('expoId') expoId: string,
    @Param('registrationId') registrationId: string,
  ): Promise<RegistrationResponseDto> {
    return this.registrationsService.cancelRegistration(expoId, registrationId);
  }

  @Patch(':registrationId/attendance')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async updateAttendance(
    @Param('expoId') expoId: string,
    @Param('registrationId') registrationId: string,
    @Body() dto: UpdateAttendanceDto,
  ): Promise<RegistrationResponseDto> {
    return this.registrationsService.updateAttendance(
      expoId,
      registrationId,
      dto,
    );
  }
}
