import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateChecklistItemDto {
  @IsNotEmpty({ message: 'Title is required' })
  @IsString({ message: 'Title must be a string' })
  @MinLength(1, { message: 'Title must not be empty' })
  @MaxLength(255, { message: 'Title cannot exceed 255 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Position must be an integer' })
  @Min(0, { message: 'Position cannot be negative' })
  position?: number;
}

export class ChecklistItemUserSummaryDto {
  id: string;
  username: string;
  displayName: string | null;
}

export class ChecklistItemResponseDto {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
  completedById: string | null;
  completedAt: Date | null;
  completedBy?: ChecklistItemUserSummaryDto | null;
}
