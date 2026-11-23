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
import { BoothStatus } from '../../../../generated/prisma/enums.js';

export class CreateZoneDto {
  @IsNotEmpty({ message: 'Zone name is required' })
  @IsString({ message: 'Zone name must be a string' })
  @MinLength(2, { message: 'Zone name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Zone name cannot exceed 100 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  name: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(1000, { message: 'Description cannot exceed 1000 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Position must be an integer' })
  @Min(0, { message: 'Position cannot be negative' })
  position?: number;
}

export class ZoneBoothSummaryDto {
  id: string;
  boothCode: string;
  status: BoothStatus;
  sizeDescription?: string | null;
}

export class ZoneResponseDto {
  id: string;
  expoId: string;
  name: string;
  description: string | null;
  position: number | null;
  createdAt: Date;
  updatedAt: Date;
  boothCount?: number;
  booths?: ZoneBoothSummaryDto[];
}
