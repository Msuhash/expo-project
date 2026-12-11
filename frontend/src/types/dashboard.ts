import type { ExpoStatus } from "@/types/expo";

export type DashboardSessionType =
  | "Presentation"
  | "Speech"
  | "Panel"
  | "Demonstration";

export type DashboardSessionStatus = "Scheduled" | "Cancelled" | "Completed";

export type DashboardTaskStatus = "ToDo" | "InProgress" | "Completed";

export type DashboardTaskPriority = "Low" | "Medium" | "High";

export interface DashboardExpoSummary {
  id: string;
  name: string;
  slug: string;
  status: ExpoStatus;
  startAt: string;
  endAt: string;
  venueName: string;
  capacity: number | null;
  registrationEnabled: boolean;
  registrationDeadline: string | null;
}

export interface DashboardTeamSummary {
  activeMembers: number;
  pendingInvitations: number;
}

export interface DashboardTasksSummary {
  total: number;
  toDo: number;
  inProgress: number;
  completed: number;
  overdue: number;
  myOpenTasks: number;
}

export interface DashboardExhibitorsSummary {
  total: number;
  invited: number;
  confirmed: number;
  withdrawn: number;
}

export interface DashboardBoothsSummary {
  totalZones: number;
  totalBooths: number;
  available: number;
  reserved: number;
  unavailable: number;
  activeAllocations: number;
}

export interface DashboardUpcomingSession {
  id: string;
  title: string;
  type: DashboardSessionType;
  status: DashboardSessionStatus;
  startAt: string;
  endAt: string;
  stageName: string;
}

export interface DashboardAgendaSummary {
  totalStages: number;
  totalSessions: number;
  scheduled: number;
  completed: number;
  cancelled: number;
  upcomingSessions: DashboardUpcomingSession[];
}

export interface DashboardRegistrationsSummary {
  registered: number;
  cancelled: number;
  checkedIn: number;
  notCheckedIn: number;
  capacity: number | null;
  remainingSpots: number | null;
}

export interface DashboardRecentTask {
  id: string;
  title: string;
  status: DashboardTaskStatus;
  priority: DashboardTaskPriority;
  updatedAt: string;
}

export interface DashboardRecentMessage {
  id: string;
  content: string;
  createdAt: string;
  senderName: string;
}

export interface DashboardRecentUpdates {
  recentTasks: DashboardRecentTask[];
  recentMessages: DashboardRecentMessage[];
}

export interface DashboardResponse {
  expo: DashboardExpoSummary;
  team: DashboardTeamSummary;
  tasks: DashboardTasksSummary;
  exhibitors: DashboardExhibitorsSummary;
  booths: DashboardBoothsSummary;
  agenda: DashboardAgendaSummary;
  registrations: DashboardRegistrationsSummary;
  recentUpdates: DashboardRecentUpdates;
}
