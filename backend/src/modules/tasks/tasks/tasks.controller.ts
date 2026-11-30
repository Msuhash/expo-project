import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { ExpoAccessGuard } from '../../../common/guards/expo-access.guard.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import { ExpoRole } from '../../../generated/prisma/enums.js';
import { TasksService } from './tasks.service.js';
import { CreateTaskDto, TaskResponseDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { QueryTasksDto } from './dto/query-tasks.dto.js';

@Controller('expos/:expoId/tasks')
@UseGuards(JwtAuthGuard, ExpoAccessGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.CREATED)
  async createTask(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateTaskDto,
  ): Promise<TaskResponseDto> {
    return this.tasksService.createTask(expoId, userId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllTasks(
    @Param('expoId') expoId: string,
    @Query() query: QueryTasksDto,
  ): Promise<TaskResponseDto[]> {
    return this.tasksService.getAllTasks(expoId, query);
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  async getMyTasks(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
    @Query() query: QueryTasksDto,
  ): Promise<TaskResponseDto[]> {
    return this.tasksService.getMyTasks(expoId, userId, query);
  }

  @Get('created-by-me')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async getMyCreatedTasks(
    @Param('expoId') expoId: string,
    @CurrentUser('userId') userId: string,
    @Query() query: QueryTasksDto,
  ): Promise<TaskResponseDto[]> {
    return this.tasksService.getMyCreatedTasks(expoId, userId, query);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getTaskById(
    @Param('expoId') expoId: string,
    @Param('id') id: string,
  ): Promise<TaskResponseDto> {
    return this.tasksService.getTaskById(expoId, id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async updateTask(
    @Param('expoId') expoId: string,
    @Param('id') id: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    return this.tasksService.updateTask(expoId, userId, id, dto);
  }

  @Delete(':id')
  @Roles(ExpoRole.Admin, ExpoRole.Manager)
  @HttpCode(HttpStatus.OK)
  async deleteTask(
    @Param('expoId') expoId: string,
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    return this.tasksService.deleteTask(expoId, id);
  }
}
