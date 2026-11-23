import { Controller, HttpCode, HttpStatus, UseGuards, Post, Get, Body, Param, Patch, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { AllocationsService } from './allocations.service.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { CreateAllocationDto, BoothAllocationResponseDto } from './dto/create-allocation.dto.js';
import { AllocationStatus, ExpoRole } from '../../../generated/prisma/enums.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';

@Controller('expos/:expoId/allocations')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class AllocationsController {
  constructor(private readonly allocationsService: AllocationsService) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createAllocation(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateAllocationDto,
  ): Promise<BoothAllocationResponseDto> {
    return this.allocationsService.createAllocation(expoId, userId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllocations(@Param('expoId') expoId: string, @Query('status') status?: AllocationStatus): Promise<BoothAllocationResponseDto[]> {
    return this.allocationsService.getAllocations(expoId, status);
  }

  @Get(':allocationId')
  @HttpCode(HttpStatus.OK)
  async getAllocationById(
    @Param('expoId') expoId: string,
    @Param('allocationId') allocationId: string,
  ): Promise<BoothAllocationResponseDto> {
    return this.allocationsService.getAllocationById(expoId, allocationId);
  }

  @Patch(':allocationId/release')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async releaseAllocation(
    @Param('expoId') expoId: string,
    @Param('allocationId') allocationId: string,
  ): Promise<BoothAllocationResponseDto> {
    return this.allocationsService.releaseAllocation(expoId, allocationId);
  }
}
