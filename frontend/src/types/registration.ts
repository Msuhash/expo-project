export type RegistrationStatus = "Registered" | "Cancelled";

export type AttendanceStatus = "NotCheckedIn" | "CheckedIn";

export interface PublicExpoRegistrationInfo {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  startAt: string;
  endAt: string;
  capacity: number | null;
  remainingSpots: number | null;
  venueName: string;
  venueAddress: string;
  registrationEnabled: boolean;
  registrationDeadline: string | null;
  isRegistrationOpen: boolean;
}

export interface CreateRegistrationPayload {
  fullName: string;
  email: string;
  phone?: string;
  organization?: string;
}

export interface Registration {
  id: string;
  expoId: string;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string | null;
  registrationStatus: RegistrationStatus;
  attendanceStatus: AttendanceStatus;
  registeredAt: string;
  checkedInAt: string | null;
  updatedAt: string;
}

export interface QueryRegistrationsParams {
  registrationStatus?: RegistrationStatus;
  attendanceStatus?: AttendanceStatus;
  search?: string;
}

export interface UpdateAttendancePayload {
  attendanceStatus: AttendanceStatus;
}
