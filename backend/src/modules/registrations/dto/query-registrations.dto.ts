import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  AttendanceStatus,
  RegistrationStatus,
} from '../../../generated/prisma/enums.js';

export class QueryRegistrationsDto {
  @IsOptional()
  @IsEnum(RegistrationStatus, {
    message: 'Registration status must be either Registered or Cancelled',
  })
  registrationStatus?: RegistrationStatus;

  @IsOptional()
  @IsEnum(AttendanceStatus, {
    message: 'Attendance status must be either NotCheckedIn or CheckedIn',
  })
  attendanceStatus?: AttendanceStatus;

  @IsOptional()
  @IsString({ message: 'Search query must be a string' })
  @MaxLength(100, { message: 'Search query cannot exceed 100 characters' })
  @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  search?: string;
}
