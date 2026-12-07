import {
  ExpoStatus,
  SessionStatus,
  SessionType,
  TaskPriority,
  TaskStatus,
} from '../../../generated/prisma/enums.js';

export class DashboardExpoSummaryDto {
  id: string;
  name: string;
  slug: string;
  status: ExpoStatus;
  startAt: Date;
  endAt: Date;
  venueName: string;
  capacity: number | null;
  registrationEnabled: boolean;
  registrationDeadline: Date | null;
}

export class DashboardTeamSummaryDto {
  activeMembers: number;
  pendingInvitations: number;
}

export class DashboardTasksSummaryDto {
  total: number;
  toDo: number;
  inProgress: number;
  completed: number;
  overdue: number;
  myOpenTasks: number;
}

export class DashboardExhibitorsSummaryDto {
  total: number;
  invited: number;
  confirmed: number;
  withdrawn: number;
}

export class DashboardBoothsSummaryDto {
  totalZones: number;
  totalBooths: number;
  available: number;
  reserved: number;
  unavailable: number;
  activeAllocations: number;
}

export class DashboardUpcomingSessionDto {
  id: string;
  title: string;
  type: SessionType;
  status: SessionStatus;
  startAt: Date;
  endAt: Date;
  stageName: string;
}

export class DashboardAgendaSummaryDto {
  totalStages: number;
  totalSessions: number;
  scheduled: number;
  completed: number;
  cancelled: number;
  upcomingSessions: DashboardUpcomingSessionDto[];
}

export class DashboardRegistrationsSummaryDto {
  registered: number;
  cancelled: number;
  checkedIn: number;
  notCheckedIn: number;
  capacity: number | null;
  remainingSpots: number | null;
}

export class DashboardRecentTaskDto {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  updatedAt: Date;
}

export class DashboardRecentMessageDto {
  id: string;
  content: string;
  createdAt: Date;
  senderName: string;
}

export class DashboardRecentUpdatesDto {
  recentTasks: DashboardRecentTaskDto[];
  recentMessages: DashboardRecentMessageDto[];
}

export class DashboardResponseDto {
  expo: DashboardExpoSummaryDto;
  team: DashboardTeamSummaryDto;
  tasks: DashboardTasksSummaryDto;
  exhibitors: DashboardExhibitorsSummaryDto;
  booths: DashboardBoothsSummaryDto;
  agenda: DashboardAgendaSummaryDto;
  registrations: DashboardRegistrationsSummaryDto;
  recentUpdates: DashboardRecentUpdatesDto;
}
