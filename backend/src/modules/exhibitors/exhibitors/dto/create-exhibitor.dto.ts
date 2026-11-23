import {
  IsString,
  IsOptional,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsUrl,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ExhibitorStatus } from '../../../../generated/prisma/enums.js';

export class CreateExhibitorDto {
  @IsNotEmpty({ message: 'company name is empty and it is required' })
  @IsString({ message: 'company name should be string' })
  @MaxLength(100, {
    message: 'the company name should not exceed 100 characters',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  companyName: string;

  @IsNotEmpty({ message: 'contact name is empty and it is required' })
  @IsString()
  @MinLength(3, { message: 'contact name should have at least 3 characters' })
  @MaxLength(50, { message: 'contact name cannot exceed 50 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  contactName: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsNotEmpty({ message: 'contact email is empty and it is required' })
  @IsEmail({}, { message: 'contact email should be email' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  contactEmail: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000, {
    message: 'description should not have more than 2000 characters',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @IsOptional()
  @IsEnum(ExhibitorStatus, {
    message: 'Status must be one of: Invited, Confirmed, Withdrawn',
  })
  status?: ExhibitorStatus;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'the category should not exceed 50 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  category?: string;

  @IsOptional()
  @IsUrl({}, { message: 'the URL should be valid' })
  websiteUrl?: string;
}

export class ExhibitorBoothSummaryDto {
  boothId: string;
  boothCode: string;
  zoneId: string;
  zoneName: string;
}

export class ExhibitorResponseDto {
  id: string;
  expoId: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  websiteUrl: string | null;
  description: string | null;
  category: string | null;
  status: ExhibitorStatus;
  createdAt: Date;
  updatedAt: Date;
  currentBooth?: ExhibitorBoothSummaryDto | null;
}
