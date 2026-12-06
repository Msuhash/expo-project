import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { SessionStatus, SessionType } from '../../../../generated/prisma/enums.js';

export class CreateStageDto {
  @IsNotEmpty({ message: 'Stage name is required' })
  @IsString({ message: 'Stage name must be a string' })
  @MinLength(2, { message: 'Stage name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Stage name cannot exceed 100 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(1000, { message: 'Description cannot exceed 1000 characters' })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Capacity must be an integer' })
  @Min(1, { message: 'Capacity must be at least 1' })
  capacity?: number;
}

export class StageSessionSummaryDto {
  id: string;
  title: string;
  type: SessionType;
  status: SessionStatus;
  startAt: Date;
  endAt: Date;
}

export class StageResponseDto {
  id: string;
  expoId: string;
  name: string;
  description: string | null;
  capacity: number | null;
  createdAt: Date;
  updatedAt: Date;
  sessionCount?: number;
  sessions?: StageSessionSummaryDto[];
}