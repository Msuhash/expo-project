import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { BoothStatus } from '../../../../generated/prisma/enums.js';

export class CreateBoothDto {
  @IsNotEmpty({ message: 'Zone ID is required' })
  @IsString({ message: 'Zone ID must be a string' })
  zoneId: string;

  @IsNotEmpty({ message: 'Booth code is required' })
  @IsString({ message: 'Booth code must be a string' })
  @MaxLength(50, { message: 'Booth code cannot exceed 50 characters' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  boothCode: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MaxLength(1000, { message: 'Description cannot exceed 1000 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @IsOptional()
  @IsString({ message: 'Size description must be a string' })
  @MaxLength(100, { message: 'Size description cannot exceed 100 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  sizeDescription?: string;

  @IsOptional()
  @IsEnum(BoothStatus, {
    message: 'Status must be one of: Available, Reserved, Unavailable',
  })
  status?: BoothStatus;
}

export class BoothZoneSummaryDto {
  id: string;
  name: string;
}

export class BoothExhibitorSummaryDto {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
}

export class BoothResponseDto {
  id: string;
  zoneId: string;
  boothCode: string;
  status: BoothStatus;
  description: string | null;
  sizeDescription: string | null;
  createdAt: Date;
  updatedAt: Date;
  zone?: BoothZoneSummaryDto;
  currentExhibitor?: BoothExhibitorSummaryDto | null;
}
