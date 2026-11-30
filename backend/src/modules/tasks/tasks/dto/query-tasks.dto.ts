import { IsEnum, IsOptional, IsString } from 'class-validator';
import { TaskPriority, TaskStatus } from '../../../../generated/prisma/enums.js';

export class QueryTasksDto {
  @IsOptional()
  @IsEnum(TaskStatus, {
    message: 'Status must be either ToDo, InProgress, or Completed',
  })
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority, {
    message: 'Priority must be either Low, Medium, or High',
  })
  priority?: TaskPriority;

  @IsOptional()
  @IsString({ message: 'Assignee ID must be a string' })
  assigneeId?: string;

  @IsOptional()
  @IsString({ message: 'Creator ID must be a string' })
  createdById?: string;

  @IsOptional()
  @IsString({ message: 'Search query must be a string' })
  search?: string;
}
