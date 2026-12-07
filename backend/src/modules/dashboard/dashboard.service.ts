import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import {
  AllocationStatus,
  AttendanceStatus,
  BoothStatus,
  ExhibitorStatus,
  InvitationStatus,
  MembershipStatus,
  RegistrationStatus,
  SessionStatus,
  SessionType,
  TaskStatus,
} from '../../generated/prisma/enums.js';
import {
  DashboardAgendaSummaryDto,
  DashboardBoothsSummaryDto,
  DashboardExhibitorsSummaryDto,
  DashboardRegistrationsSummaryDto,
  DashboardResponseDto,
  DashboardTasksSummaryDto,
} from './dto/dashboard-response.dto.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(
    expoId: string,
    userId: string,
  ): Promise<DashboardResponseDto> {
    const now = new Date();

    const [
      expo,
      activeMembers,
      pendingInvitations,
      taskStatusGroups,
      overdueTasks,
      myOpenTasks,
      exhibitorStatusGroups,
      totalZones,
      boothStatusGroups,
      activeAllocations,
      totalStages,
      sessionStatusGroups,
      upcomingSessions,
      registrationStatusGroups,
      checkedInCount,
      recentTasks,
      recentMessages,
    ] = await Promise.all([
      this.prisma.expo.findUnique({
        where: { id: expoId },
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          startAt: true,
          endAt: true,
          venueName: true,
          capacity: true,
          registrationEnabled: true,
          registrationDeadline: true,
        },
      }),
      this.prisma.expoMembership.count({
        where: { expoId, status: MembershipStatus.Active },
      }),
      this.prisma.invitation.count({
        where: { expoId, status: InvitationStatus.Pending },
      }),
      this.prisma.task.groupBy({
        by: ['status'],
        where: { expoId },
        _count: { _all: true },
      }),
      this.prisma.task.count({
        where: {
          expoId,
          status: { not: TaskStatus.Completed },
          deadline: { lt: now },
        },
      }),
      this.prisma.task.count({
        where: {
          expoId,
          assigneeId: userId,
          status: { not: TaskStatus.Completed },
        },
      }),
      this.prisma.exhibitor.groupBy({
        by: ['status'],
        where: { expoId },
        _count: { _all: true },
      }),
      this.prisma.showcaseZone.count({
        where: { expoId },
      }),
      this.prisma.booth.groupBy({
        by: ['status'],
        where: { zone: { expoId } },
        _count: { _all: true },
      }),
      this.prisma.boothAllocation.count({
        where: {
          status: AllocationStatus.Active,
          booth: { zone: { expoId } },
        },
      }),
      this.prisma.stage.count({
        where: { expoId },
      }),
      this.prisma.session.groupBy({
        by: ['status'],
        where: { expoId },
        _count: { _all: true },
      }),
      this.prisma.session.findMany({
        where: {
          expoId,
          status: SessionStatus.Scheduled,
          startAt: { gte: now },
        },
        select: {
          id: true,
          title: true,
          type: true,
          status: true,
          startAt: true,
          endAt: true,
          stage: { select: { name: true } },
        },
        orderBy: { startAt: 'asc' },
        take: 5,
      }),
      this.prisma.visitorRegistration.groupBy({
        by: ['registrationStatus'],
        where: { expoId },
        _count: { _all: true },
      }),
      this.prisma.visitorRegistration.count({
        where: {
          expoId,
          registrationStatus: RegistrationStatus.Registered,
          attendanceStatus: AttendanceStatus.CheckedIn,
        },
      }),
      this.prisma.task.findMany({
        where: { expoId },
        select: {
          id: true,
          title: true,
          status: true,
          priority: true,
          updatedAt: true,
        },
        orderBy: { updatedAt: 'desc' },
        take: 5,
      }),
      this.prisma.discussionMessage.findMany({
        where: { expoId },
        select: {
          id: true,
          content: true,
          createdAt: true,
          sender: {
            select: {
              username: true,
              displayName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    if (!expo) {
      throw new NotFoundException('Expo not found');
    }

    return {
      expo,
      team: {
        activeMembers,
        pendingInvitations,
      },
      tasks: this.buildTaskSummary(
        taskStatusGroups,
        overdueTasks,
        myOpenTasks,
      ),
      exhibitors: this.buildExhibitorSummary(exhibitorStatusGroups),
      booths: this.buildBoothSummary(
        totalZones,
        boothStatusGroups,
        activeAllocations,
      ),
      agenda: this.buildAgendaSummary(
        totalStages,
        sessionStatusGroups,
        upcomingSessions,
      ),
      registrations: this.buildRegistrationSummary(
        registrationStatusGroups,
        checkedInCount,
        expo.capacity,
      ),
      recentUpdates: {
        recentTasks,
        recentMessages: recentMessages.map((msg) => ({
          id: msg.id,
          content: msg.content,
          createdAt: msg.createdAt,
          senderName: msg.sender.displayName ?? msg.sender.username,
        })),
      },
    };
  }

  private buildTaskSummary(
    groups: { status: TaskStatus; _count: { _all: number } }[],
    overdue: number,
    myOpenTasks: number,
  ): DashboardTasksSummaryDto {
    const counts = {
      [TaskStatus.ToDo]: 0,
      [TaskStatus.InProgress]: 0,
      [TaskStatus.Completed]: 0,
    };
    for (const group of groups) {
      counts[group.status] = group._count._all;
    }

    const toDo = counts[TaskStatus.ToDo];
    const inProgress = counts[TaskStatus.InProgress];
    const completed = counts[TaskStatus.Completed];

    return {
      total: toDo + inProgress + completed,
      toDo,
      inProgress,
      completed,
      overdue,
      myOpenTasks,
    };
  }

  private buildExhibitorSummary(
    groups: { status: ExhibitorStatus; _count: { _all: number } }[],
  ): DashboardExhibitorsSummaryDto {
    const counts = {
      [ExhibitorStatus.Invited]: 0,
      [ExhibitorStatus.Confirmed]: 0,
      [ExhibitorStatus.Withdrawn]: 0,
    };
    for (const group of groups) {
      counts[group.status] = group._count._all;
    }

    const invited = counts[ExhibitorStatus.Invited];
    const confirmed = counts[ExhibitorStatus.Confirmed];
    const withdrawn = counts[ExhibitorStatus.Withdrawn];

    return {
      total: invited + confirmed + withdrawn,
      invited,
      confirmed,
      withdrawn,
    };
  }

  private buildBoothSummary(
    totalZones: number,
    groups: { status: BoothStatus; _count: { _all: number } }[],
    activeAllocations: number,
  ): DashboardBoothsSummaryDto {
    const counts = {
      [BoothStatus.Available]: 0,
      [BoothStatus.Reserved]: 0,
      [BoothStatus.Unavailable]: 0,
    };
    for (const group of groups) {
      counts[group.status] = group._count._all;
    }

    const available = counts[BoothStatus.Available];
    const reserved = counts[BoothStatus.Reserved];
    const unavailable = counts[BoothStatus.Unavailable];

    return {
      totalZones,
      totalBooths: available + reserved + unavailable,
      available,
      reserved,
      unavailable,
      activeAllocations,
    };
  }

  private buildAgendaSummary(
    totalStages: number,
    groups: { status: SessionStatus; _count: { _all: number } }[],
    upcomingSessions: {
      id: string;
      title: string;
      type: SessionType;
      status: SessionStatus;
      startAt: Date;
      endAt: Date;
      stage: { name: string };
    }[],
  ): DashboardAgendaSummaryDto {
    const counts = {
      [SessionStatus.Scheduled]: 0,
      [SessionStatus.Completed]: 0,
      [SessionStatus.Cancelled]: 0,
    };
    for (const group of groups) {
      counts[group.status] = group._count._all;
    }

    const scheduled = counts[SessionStatus.Scheduled];
    const completed = counts[SessionStatus.Completed];
    const cancelled = counts[SessionStatus.Cancelled];

    return {
      totalStages,
      totalSessions: scheduled + completed + cancelled,
      scheduled,
      completed,
      cancelled,
      upcomingSessions: upcomingSessions.map((session) => ({
        id: session.id,
        title: session.title,
        type: session.type,
        status: session.status,
        startAt: session.startAt,
        endAt: session.endAt,
        stageName: session.stage.name,
      })),
    };
  }

  private buildRegistrationSummary(
    groups: {
      registrationStatus: RegistrationStatus;
      _count: { _all: number };
    }[],
    checkedIn: number,
    capacity: number | null,
  ): DashboardRegistrationsSummaryDto {
    const counts = {
      [RegistrationStatus.Registered]: 0,
      [RegistrationStatus.Cancelled]: 0,
    };
    for (const group of groups) {
      counts[group.registrationStatus] = group._count._all;
    }

    const registered = counts[RegistrationStatus.Registered];
    const cancelled = counts[RegistrationStatus.Cancelled];

    return {
      registered,
      cancelled,
      checkedIn,
      notCheckedIn: Math.max(0, registered - checkedIn),
      capacity,
      remainingSpots:
        capacity !== null ? Math.max(0, capacity - registered) : null,
    };
  }
}
