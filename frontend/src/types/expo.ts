export type ExpoStatus =
  | "Draft"
  | "Published"
  | "Ongoing"
  | "Completed"
  | "Cancelled";

export type ExpoRole = "Admin" | "Manager" | "Member";

export interface ExpoCategory {
  id: string;
  name: string;
  slug: string;
}

export interface ExpoCreator {
  id: string;
  username: string;
  displayName: string | null;
}

export interface Expo {
  id: string;
  createdById: string;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  startAt: string;
  endAt: string;
  venueName: string;
  venueAddress: string;
  capacity: number | null;
  status: ExpoStatus;
  registrationEnabled: boolean;
  registrationDeadline: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy?: ExpoCreator;
  categories: ExpoCategory[];
  myRole?: ExpoRole | null;
}

export interface CreateExpoPayload {
  name: string;
  slug?: string;
  description?: string;
  coverImageUrl?: string;
  startAt: string;
  endAt: string;
  venueName: string;
  venueAddress: string;
  capacity?: number;
  status?: ExpoStatus;
  registrationEnabled?: boolean;
  registrationDeadline?: string;
  categoryIds?: string[];
}

export type UpdateExpoPayload = Partial<CreateExpoPayload>;

export interface DeleteExpoResponse {
  success: boolean;
  message: string;
}
