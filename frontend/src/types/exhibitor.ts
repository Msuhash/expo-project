export type ExhibitorStatus = "Invited" | "Confirmed" | "Withdrawn";

export type BoothStatus = "Available" | "Unavailable" | "Reserved";

export type AllocationStatus = "Active" | "Released";

export interface ExhibitorBoothSummary {
  boothId: string;
  boothCode: string;
  zoneId: string;
  zoneName: string;
}

export interface Exhibitor {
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
  createdAt: string;
  updatedAt: string;
  currentBooth?: ExhibitorBoothSummary | null;
}

export interface CreateExhibitorPayload {
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  description?: string;
  status?: ExhibitorStatus;
  category?: string;
  websiteUrl?: string;
}

export type UpdateExhibitorPayload = Partial<CreateExhibitorPayload>;

export interface ZoneBoothSummary {
  id: string;
  boothCode: string;
  status: BoothStatus;
  sizeDescription?: string | null;
}

export interface ShowcaseZone {
  id: string;
  expoId: string;
  name: string;
  description: string | null;
  position: number | null;
  createdAt: string;
  updatedAt: string;
  boothCount?: number;
  booths?: ZoneBoothSummary[];
}

export interface CreateZonePayload {
  name: string;
  description?: string;
  position?: number;
}

export type UpdateZonePayload = Partial<CreateZonePayload>;

export interface BoothZoneSummary {
  id: string;
  name: string;
}

export interface BoothExhibitorSummary {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
}

export interface Booth {
  id: string;
  zoneId: string;
  boothCode: string;
  status: BoothStatus;
  description: string | null;
  sizeDescription: string | null;
  createdAt: string;
  updatedAt: string;
  zone?: BoothZoneSummary;
  currentExhibitor?: BoothExhibitorSummary | null;
}

export interface CreateBoothPayload {
  zoneId: string;
  boothCode: string;
  description?: string;
  sizeDescription?: string;
  status?: BoothStatus;
}

export type UpdateBoothPayload = Partial<CreateBoothPayload>;

export interface BoothAllocationSummary {
  id: string;
  boothCode: string;
  zoneId: string;
  zoneName: string;
}

export interface ExhibitorAllocationSummary {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
}

export interface AllocationUserSummary {
  id: string;
  username: string;
  displayName: string | null;
}

export interface BoothAllocation {
  id: string;
  boothId: string;
  exhibitorId: string;
  allocatedById: string;
  status: AllocationStatus;
  allocatedAt: string;
  releasedAt: string | null;
  booth?: BoothAllocationSummary;
  exhibitor?: ExhibitorAllocationSummary;
  allocatedBy?: AllocationUserSummary;
}

export interface CreateAllocationPayload {
  boothId: string;
  exhibitorId: string;
}

export interface ExhibitorMessageResponse {
  message: string;
}
