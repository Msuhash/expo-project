import { IsEnum, IsNotEmpty } from 'class-validator';
import { AttendanceStatus } from '../../../generated/prisma/enums.js';

export class UpdateAttendanceDto {
  @IsNotEmpty({ message: 'Attendance status is required' })
  @IsEnum(AttendanceStatus, {
    message: 'Attendance status must be either NotCheckedIn or CheckedIn',
  })
  attendanceStatus: AttendanceStatus;
}
