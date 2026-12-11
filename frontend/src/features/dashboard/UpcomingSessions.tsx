import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { DashboardAgendaSummary } from "@/types/dashboard";

interface UpcomingSessionsProps {
  expoId: string;
  agenda: DashboardAgendaSummary;
}

export function UpcomingSessions({ expoId, agenda }: UpcomingSessionsProps) {
  return (
    <section className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-3 border-b border-ivory-border pb-3">
        <div className="flex items-center gap-2">
          <CalendarDays
            className="w-4 h-4 text-dusty-teal-deep shrink-0"
            aria-hidden="true"
          />
          <h2 className="font-title text-title-md text-ink-black">
            Upcoming Sessions
          </h2>
        </div>

        <Link
          href={`/expos/${expoId}/agenda`}
          className="inline-flex items-center gap-1 font-label text-label-md text-dusty-teal-deep hover:text-ink-black transition-colors duration-150"
        >
          <span>Full Agenda</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 font-mono text-mono-sm text-ivory-muted">
        <span>{agenda.totalStages} Stages</span>
        <span>•</span>
        <span>{agenda.scheduled} Scheduled</span>
        <span>•</span>
        <span>{agenda.completed} Completed</span>
      </div>

      {agenda.upcomingSessions.length === 0 ? (
        <div className="p-gutter-md rounded bg-ivory-surface border border-dashed border-ivory-border text-center font-body text-body-sm text-ivory-muted">
          No upcoming sessions scheduled yet.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {agenda.upcomingSessions.map((session) => (
            <div
              key={session.id}
              className="p-3 rounded bg-ivory-surface border border-ivory-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-title text-body-md font-semibold text-ink-black truncate">
                  {session.title}
                </div>
                <div className="font-body text-body-sm text-ivory-muted">
                  {session.stageName} • {session.type}
                </div>
              </div>
              <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums shrink-0">
                {formatDateTime(session.startAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
