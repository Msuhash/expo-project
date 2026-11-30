import { IsNotEmpty, IsOptional, IsString, MaxLength, IsEnum, IsDate, MinLength } from "class-validator"
import { TaskPriority, TaskStatus } from "../../../../generated/prisma/enums.js"
import { Type, Transform } from "class-transformer"

export class CreateTaskDto {

    @IsNotEmpty({ message: 'Assignee ID is required' })
    @IsString({ message: 'Assignee ID must be a string' })
    assigneeId: string

    @IsNotEmpty({ message: 'Task title is required' })
    @IsString({ message: 'Task title must be a string' })   
    @MinLength(2, { message: 'Task title must be at least 2 characters long' })
    @MaxLength(150, { message: 'Task title cannot exceed 150 characters' })
    @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
    title: string

    @IsOptional()
    @IsString({ message: 'Description must be a string' })
    @MaxLength(500, {message: "The description must not exceed 500 characters"})
    @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
    description?: string

    @IsEnum(TaskPriority, {message: "Priority must be either High, Medium, or Low"})
    @IsOptional()
    priority?: TaskPriority

    @IsEnum(TaskStatus, {message: "Status must be either ToDo, In-progress, or Completed"})
    @IsOptional()
    status?: TaskStatus

    @Type(() => Date)
    @IsDate({ message: 'Deadline must be a valid date' })
    @IsOptional()
    deadline?: Date
}

export class TaskExpoDto {
    id: string
    name: string
    status: string
}

export class TaskCreatorDto {
    id: string
    username: string
    displayName: string | null
}

export class TaskAssigneeDto {
    id: string
    username: string
    displayName: string | null
}

export class TaskUserSummaryDto {
  id: string;
  username: string;
  displayName: string | null;
}

export class ChecklistItemDto {
    id: string
    title: string
    isCompleted: boolean
    position: number
}

export class CommentDto {
    id: string
    comment: string
    createdAt: Date
    authorId: string
    author?: TaskUserSummaryDto
    
}

export class TaskResponseDto {
    id: string
    expoId: string
    createdById: string
    assigneeId: string
    title: string
    description?: string | null
    priority: TaskPriority
    status: TaskStatus
    deadline?: Date | null;
    createdAt: Date
    updatedAt: Date
    expo?: TaskExpoDto
    createdBy?: TaskCreatorDto
    assignee: TaskAssigneeDto
    checklistItems?: ChecklistItemDto[]
    comments?: CommentDto[]
}
