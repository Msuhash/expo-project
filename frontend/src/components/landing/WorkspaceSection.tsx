const PENDING_TASKS = [
  {
    title: "Finalize registration desk check-in tablets",
    assignee: "David Reyes",
  },
  {
    title: "Confirm Booth C-04 signage delivery",
    assignee: "Soraia Alverez",
  },
  {
    title: "Send presenter arrival briefing",
    assignee: "Maren Lindqvist",
  },
] as const;

const TEAM_ACTIVITY = [
  {
    actor: "Maren",
    action: "assigned Booth C-02 to Atelier Lind.",
    time: "12m ago",
    highlight: true,
  },
  {
    actor: "David",
    action: "completed Stage B lighting check.",
    time: "44m ago",
    highlight: false,
  },
] as const;

export function WorkspaceSection() {
  return (
    <section
      id="solutions"
      className="bg-ink-black text-on-ink-black py-16 md:py-28 border-b border-ink-border scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div className="max-w-2xl mb-12 md:mb-14 flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm uppercase text-dusty-teal">
            CENTRALIZED WORKSPACE
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-ink-black text-balance">
            One workspace. Complete visibility.
          </h2>
        </div>

        {/* Rich Product Demonstration Interface */}
        <div className="bg-ink-surface border border-ink-border rounded-lg p-gutter-md sm:p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          {/* Expo Overview Header */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-ink-border">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-dusty-teal">
                Expo Overview
              </span>
              <h3 className="font-body text-headline-md text-on-ink-black">
                Regional Manufacturing &amp; Design Showcase
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-mono-sm text-ink-muted">
                Venue: East Convention Hall
              </span>
              <span className="px-3 py-1 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-md">
                Live Preparation
              </span>
            </div>
          </div>

          {/* Warm Ivory Surface Cards Inside Dark Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            {/* Task Completion Statistics + Pending Tasks (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              {/* Task Completion Stats */}
              <div className="bg-ivory-surface text-ink-black rounded-md p-gutter-md sm:p-gutter-lg border border-ivory-border flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-ink-black">
                    Task Completion Statistics
                  </span>
                  <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums shrink-0">
                    82% Complete
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  <div className="p-3 rounded bg-warm-ivory border border-ivory-border">
                    <div className="font-label text-label-sm text-ivory-muted">
                      Completed
                    </div>
                    <div className="font-body text-headline-md text-ink-black tabular-nums">
                      41
                    </div>
                  </div>
                  <div className="p-3 rounded bg-warm-ivory border border-ivory-border">
                    <div className="font-label text-label-sm text-ivory-muted">
                      In Progress
                    </div>
                    <div className="font-body text-headline-md text-dusty-teal-deep tabular-nums">
                      6
                    </div>
                  </div>
                  <div className="p-3 rounded bg-warm-ivory border border-ivory-border">
                    <div className="font-label text-label-sm text-ivory-muted">
                      Pending
                    </div>
                    <div className="font-body text-headline-md text-ink-black tabular-nums">
                      3
                    </div>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-ivory-border overflow-hidden">
                  <div className="h-full bg-dusty-teal w-[82%] rounded-full" />
                </div>
              </div>

              {/* Pending Tasks */}
              <div className="bg-warm-ivory text-ink-black rounded-md p-gutter-md sm:p-gutter-lg border border-ivory-border flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 border-b border-ivory-border pb-2.5">
                  <span className="font-title text-title-md text-ink-black">
                    Pending Tasks
                  </span>
                  <span className="font-label text-label-sm uppercase text-dusty-teal-deep shrink-0">
                    3 Remaining
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  {PENDING_TASKS.map((task) => (
                    <div
                      key={task.title}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-3 p-2.5 rounded bg-ivory-surface border border-ivory-border"
                    >
                      <span className="font-body text-body-sm text-ink-black">
                        {task.title}
                      </span>
                      <span className="font-mono text-mono-sm text-ivory-muted shrink-0">
                        {task.assignee}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Team Activity + Booth Assignments + Upcoming Presentations (5 cols) */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
              {/* Team Activity */}
              <div className="bg-warm-ivory text-ink-black rounded-md p-gutter-md sm:p-gutter-lg border border-ivory-border flex flex-col gap-3">
                <span className="font-title text-title-md text-ink-black border-b border-ivory-border pb-2.5">
                  Team Activity
                </span>
                <div className="flex flex-col gap-2.5 text-body-sm">
                  {TEAM_ACTIVITY.map((entry) => (
                    <div
                      key={entry.time}
                      className="flex items-center gap-2.5"
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          entry.highlight ? "bg-dusty-teal" : "bg-ink-black"
                        }`}
                        aria-hidden="true"
                      />
                      <div>
                        <span className="font-semibold text-ink-black">
                          {entry.actor}
                        </span>{" "}
                        {entry.action}
                        <span className="block font-mono text-mono-sm text-ivory-muted">
                          {entry.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Booth Assignments */}
              <div className="bg-ivory-surface text-ink-black rounded-md p-gutter-md sm:p-gutter-lg border border-ivory-border flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-ivory-border pb-2.5">
                  <span className="font-title text-title-md text-ink-black">
                    Booth Assignments
                  </span>
                  <span className="font-mono text-mono-sm text-dusty-teal-deep">
                    Hall C
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="p-2.5 rounded bg-warm-ivory border border-ivory-border flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-ink-black">
                      C-01
                    </span>
                    <span className="font-body text-body-sm text-ivory-muted">
                      Assigned
                    </span>
                  </div>
                  <div className="p-2.5 rounded bg-warm-ivory border border-ivory-border flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-ink-black">
                      C-02
                    </span>
                    <span className="font-body text-body-sm text-dusty-teal-deep">
                      Atelier Lind
                    </span>
                  </div>
                </div>
              </div>

              {/* Upcoming Presentations */}
              <div className="bg-warm-ivory text-ink-black rounded-md p-gutter-md sm:p-gutter-lg border border-ivory-border flex flex-col gap-2.5">
                <span className="font-title text-title-md text-ink-black border-b border-ivory-border pb-2">
                  Upcoming Presentations
                </span>
                <div className="flex items-center justify-between gap-2 text-body-sm">
                  <span className="text-ink-black">
                    Modular Exhibition Design
                  </span>
                  <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums shrink-0">
                    13:30
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-body-sm">
                  <span className="text-ink-black">
                    Indoor Wayfinding Systems
                  </span>
                  <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums shrink-0">
                    15:00
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
