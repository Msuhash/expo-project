import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import {
  AttendanceStatus,
  RegistrationStatus,
} from '../../../generated/prisma/enums.js';

export class CreateRegistrationDto {
  @IsNotEmpty({ message: 'Full name is required' })
  @IsString({ message: 'Full name must be a string' })
  @MinLength(2, { message: 'Full name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Full name cannot exceed 100 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName: string;

  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @MaxLength(255, { message: 'Email cannot exceed 255 characters' })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email: string;

  @IsOptional()
  @IsString({ message: 'Phone number must be a string' })
  @MaxLength(30, { message: 'Phone number cannot exceed 30 characters' })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'Organization must be a string' })
  @MaxLength(200, { message: 'Organization cannot exceed 200 characters' })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  organization?: string;
}

export class PublicExpoRegistrationInfoDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  startAt: Date;
  endAt: Date;
  capacity: number | null;
  remainingSpots: number | null;
  venueName: string;
  venueAddress: string;
  registrationEnabled: boolean;
  registrationDeadline: Date | null;
  isRegistrationOpen: boolean;
}

export class RegistrationResponseDto {
  id: string;
  expoId: string;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string | null;
  registrationStatus: RegistrationStatus;
  attendanceStatus: AttendanceStatus;
  registeredAt: Date;
  checkedInAt: Date | null;
  updatedAt: Date;
}
