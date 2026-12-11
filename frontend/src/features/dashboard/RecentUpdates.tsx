import Link from "next/link";
import { ArrowRight, MessageSquare, SquareCheck } from "lucide-react";
import { formatDateShort } from "@/lib/format";
import type { DashboardRecentUpdates } from "@/types/dashboard";

interface RecentUpdatesProps {
  expoId: string;
  updates: DashboardRecentUpdates;
}

export function RecentUpdates({ expoId, updates }: RecentUpdatesProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
      {/* Recent Tasks */}
      <section className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-3 border-b border-ivory-border pb-3">
          <div className="flex items-center gap-2">
            <SquareCheck
              className="w-4 h-4 text-dusty-teal-deep shrink-0"
              aria-hidden="true"
            />
            <h2 className="font-title text-title-md text-ink-black">
              Recent Tasks
            </h2>
          </div>

          <Link
            href={`/expos/${expoId}/tasks`}
            className="inline-flex items-center gap-1 font-label text-label-md text-dusty-teal-deep hover:text-ink-black transition-colors duration-150"
          >
            <span>All Tasks</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {updates.recentTasks.length === 0 ? (
          <div className="p-gutter-md rounded bg-ivory-surface border border-dashed border-ivory-border text-center font-body text-body-sm text-ivory-muted">
            No tasks created yet.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {updates.recentTasks.map((task) => (
              <div
                key={task.id}
                className="p-3 rounded bg-ivory-surface border border-ivory-border flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-body text-body-sm font-semibold text-ink-black truncate">
                    {task.title}
                  </div>
                  <div className="font-mono text-[11px] text-ivory-muted">
                    {task.status} • {task.priority} Priority
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-ivory-muted shrink-0">
                  {formatDateShort(task.updatedAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Discussion Messages */}
      <section className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-3 border-b border-ivory-border pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare
              className="w-4 h-4 text-dusty-teal-deep shrink-0"
              aria-hidden="true"
            />
            <h2 className="font-title text-title-md text-ink-black">
              Recent Discussion
            </h2>
          </div>

          <Link
            href={`/expos/${expoId}/discussion`}
            className="inline-flex items-center gap-1 font-label text-label-md text-dusty-teal-deep hover:text-ink-black transition-colors duration-150"
          >
            <span>Open Chat</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {updates.recentMessages.length === 0 ? (
          <div className="p-gutter-md rounded bg-ivory-surface border border-dashed border-ivory-border text-center font-body text-body-sm text-ivory-muted">
            No discussion messages posted yet.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {updates.recentMessages.map((msg) => (
              <div
                key={msg.id}
                className="p-3 rounded bg-ivory-surface border border-ivory-border flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-ink-black">
                    {msg.senderName}
                  </span>
                  <span className="font-mono text-[11px] text-ivory-muted">
                    {formatDateShort(msg.createdAt)}
                  </span>
                </div>
                <p className="font-body text-body-sm text-ivory-muted line-clamp-2">
                  {msg.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
