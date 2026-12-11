export type SessionType =
  | "Presentation"
  | "Speech"
  | "Panel"
  | "Demonstration";

export type SessionStatus = "Scheduled" | "Cancelled" | "Completed";

export type ParticipantRole =
  | "Speaker"
  | "Presenter"
  | "Panelist"
  | "Moderator";

export interface StageSessionSummary {
  id: string;
  title: string;
  type: SessionType;
  status: SessionStatus;
  startAt: string;
  endAt: string;
}

export interface Stage {
  id: string;
  expoId: string;
  name: string;
  description: string | null;
  capacity: number | null;
  createdAt: string;
  updatedAt: string;
  sessionCount?: number;
  sessions?: StageSessionSummary[];
}

export interface CreateStagePayload {
  name: string;
  description?: string;
  capacity?: number;
}

export type UpdateStagePayload = Partial<CreateStagePayload>;

export interface SessionStageSummary {
  id: string;
  expoId: string;
  name: string;
  description?: string | null;
  capacity?: number | null;
}

export interface SessionCreator {
  id: string;
  username: string;
  displayName?: string | null;
}

export interface SessionParticipantSummary {
  id: string;
  sessionId: string;
  name: string;
  organization?: string | null;
  participantRole: ParticipantRole;
}

export interface Session {
  id: string;
  expoId: string;
  stageId: string;
  createdById: string;
  title: string;
  description?: string | null;
  type: SessionType;
  status: SessionStatus;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  stage?: SessionStageSummary;
  createdBy?: SessionCreator;
  participants?: SessionParticipantSummary[];
}

export interface CreateSessionPayload {
  stageId: string;
  title: string;
  description?: string;
  type: SessionType;
  status?: SessionStatus;
  startAt: string;
  endAt: string;
}

export type UpdateSessionPayload = Partial<CreateSessionPayload>;

export interface QuerySessionsParams {
  stageId?: string;
  type?: SessionType;
  status?: SessionStatus;
  search?: string;
}

export interface ParticipantSessionSummary {
  id: string;
  title: string;
  description?: string | null;
  startAt: string;
  endAt: string;
  status: SessionStatus;
  type: SessionType;
}

export interface SessionParticipant {
  id: string;
  sessionId: string;
  name: string;
  organization?: string | null;
  bio?: string | null;
  participantRole: ParticipantRole;
  createdAt: string;
  updatedAt: string;
  session?: ParticipantSessionSummary;
}

export interface CreateParticipantPayload {
  name: string;
  organization?: string;
  bio?: string;
  participantRole?: ParticipantRole;
}

export type UpdateParticipantPayload = Partial<CreateParticipantPayload>;

export interface AgendaMessageResponse {
  message: string;
}
