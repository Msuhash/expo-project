import type { ExpoRole } from "@/types/expo";

export type { ExpoRole };

export type InvitationStatus = "Pending" | "Accepted" | "Declined" | "Revoked";

export type MembershipStatus = "Active" | "Removed";

export interface InvitationUserSummary {
  id: string;
  username: string;
  displayName: string | null;
}

export interface InvitationExpoSummary {
  id: string;
  name: string;
  slug: string;
}

export interface Invitation {
  id: string;
  status: InvitationStatus;
  expoId: string;
  inviterId: string;
  inviteeId: string;
  createdAt: string;
  respondedAt: string | null;
  revokedAt: string | null;
  inviter?: InvitationUserSummary;
  invitee?: InvitationUserSummary;
  expo?: InvitationExpoSummary;
}

export interface CreateInvitationPayload {
  inviteeUserId: string;
}

export interface UpdateMemberRolePayload {
  role: ExpoRole;
}

export interface TeamActionResponse {
  message: string;
}
