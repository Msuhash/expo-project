import Link from "next/link";
import {
  IdCard,
  LayoutGrid,
  SquareCheck,
  Users,
} from "lucide-react";
import type { DashboardResponse } from "@/types/dashboard";

interface StatCardsProps {
  expoId: string;
  dashboard: DashboardResponse;
}

export function StatCards({ expoId, dashboard }: StatCardsProps) {
  const { tasks, team, exhibitors, booths, registrations } = dashboard;
  const taskCompletionPct =
    tasks.total > 0 ? Math.round((tasks.completed / tasks.total) * 100) : 0;
  const boothAssignedPct =
    booths.totalBooths > 0
      ? Math.round((booths.reserved / booths.totalBooths) * 100)
      : 0;

  return (
    <section
      aria-label="Expo summary metrics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
    >
      {/* Tasks Summary */}
      <Link
        href={`/expos/${expoId}/tasks`}
        className="group p-gutter-md rounded-md bg-ink-black text-on-ink-black border border-ink-border hover:border-dusty-teal transition-colors duration-150 flex flex-col justify-between gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase text-ink-muted">
            Tasks
          </span>
          <SquareCheck
            className="w-4 h-4 text-dusty-teal shrink-0"
            aria-hidden="true"
          />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-body text-headline-md text-on-ink-black tabular-nums">
            {tasks.completed} / {tasks.total}
          </span>
          <span className="font-mono text-mono-sm text-dusty-teal tabular-nums">
            {taskCompletionPct}% Done
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-ink-surface-elevated overflow-hidden">
          <div
            className="h-full bg-dusty-teal rounded-full transition-all duration-300"
            style={{ width: `${taskCompletionPct}%` }}
          />
        </div>
        <div className="font-body text-body-sm text-ink-muted">
          {tasks.myOpenTasks} open for you • {tasks.overdue} overdue
        </div>
      </Link>

      {/* Exhibitors & Booths */}
      <Link
        href={`/expos/${expoId}/exhibitors`}
        className="group p-gutter-md rounded-md bg-ivory-elevated border border-ivory-border hover:border-ink-black transition-colors duration-150 flex flex-col justify-between gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase text-ivory-muted">
            Booths &amp; Exhibitors
          </span>
          <LayoutGrid
            className="w-4 h-4 text-dusty-teal-deep shrink-0"
            aria-hidden="true"
          />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-body text-headline-md text-ink-black tabular-nums">
            {booths.reserved} / {booths.totalBooths}
          </span>
          <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums">
            {exhibitors.confirmed} Confirmed
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-warm-ivory overflow-hidden">
          <div
            className="h-full bg-dusty-teal rounded-full transition-all duration-300"
            style={{ width: `${boothAssignedPct}%` }}
          />
        </div>
        <div className="font-body text-body-sm text-ivory-muted">
          {booths.totalZones} zones • {booths.available} booths available
        </div>
      </Link>

      {/* Visitor Registrations */}
      <Link
        href={`/expos/${expoId}/registrations`}
        className="group p-gutter-md rounded-md bg-ivory-elevated border border-ivory-border hover:border-ink-black transition-colors duration-150 flex flex-col justify-between gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase text-ivory-muted">
            Registrations
          </span>
          <IdCard
            className="w-4 h-4 text-dusty-teal-deep shrink-0"
            aria-hidden="true"
          />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-body text-headline-md text-ink-black tabular-nums">
            {registrations.registered}
          </span>
          <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums">
            {registrations.checkedIn} Checked In
          </span>
        </div>
        <div className="font-body text-body-sm text-ivory-muted pt-1 border-t border-ivory-border/70">
          {registrations.remainingSpots !== null
            ? `${registrations.remainingSpots} spots remaining (Cap ${registrations.capacity})`
            : "Unlimited capacity"}
        </div>
      </Link>

      {/* Team Members */}
      <Link
        href={`/expos/${expoId}/team`}
        className="group p-gutter-md rounded-md bg-ivory-surface border border-ivory-border hover:border-ink-black transition-colors duration-150 flex flex-col justify-between gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm uppercase text-ivory-muted">
            Team
          </span>
          <Users
            className="w-4 h-4 text-ink-black shrink-0"
            aria-hidden="true"
          />
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-body text-headline-md text-ink-black tabular-nums">
            {team.activeMembers}
          </span>
          <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums">
            {team.pendingInvitations} Pending
          </span>
        </div>
        <div className="font-body text-body-sm text-ivory-muted pt-1 border-t border-ivory-border/70">
          Active team members collaborating
        </div>
      </Link>
    </section>
  );
}
