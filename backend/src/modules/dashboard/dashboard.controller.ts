import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { ExpoAccessGuard } from '../../common/guards/expo-access.guard.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { DashboardService } from './dashboard.service.js';
import { DashboardResponseDto } from './dto/dashboard-response.dto.js';

@Controller('expos/:expoId/dashboard')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getDashboard(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
  ): Promise<DashboardResponseDto> {
    return this.dashboardService.getDashboard(expoId, userId);
  }
}
