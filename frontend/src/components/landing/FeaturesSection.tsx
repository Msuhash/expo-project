import { Square, SquareCheck } from "lucide-react";

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="py-16 md:py-28 border-b border-ivory-border scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div className="max-w-2xl mb-12 md:mb-14 flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            BUILT FOR EVERY MOVING PART
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-ink-black text-balance">
            Everything your team needs to run an expo.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Feature 1: Expo Management (7 cols) */}
          <article className="lg:col-span-7 bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dusty-teal-deep">
                01 / EXPO MANAGEMENT
              </span>
              <h3 className="font-title text-title-lg text-ink-black">
                Expo Management
              </h3>
              <p className="font-body text-body-md text-ivory-muted max-w-xl">
                Create exhibitions, manage expo details and organize all event
                information in one place.
              </p>
            </div>
            <div className="bg-ink-black border border-ink-border rounded p-gutter-md flex flex-col gap-3">
              <div className="flex items-start sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-title text-title-md text-on-ink-black">
                    Winter Craft &amp; Material Expo
                  </div>
                  <div className="font-body text-body-sm text-ink-muted">
                    Nov 18–20, 2026 • Exhibition Hall C
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-sm shrink-0">
                  Setup Active
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-ink-border">
                <div className="bg-ink-surface p-2 rounded">
                  <div className="font-label text-label-sm text-ink-muted">
                    Halls
                  </div>
                  <div className="font-mono text-mono-sm text-on-ink-black">
                    2 Indoor
                  </div>
                </div>
                <div className="bg-ink-surface p-2 rounded">
                  <div className="font-label text-label-sm text-ink-muted">
                    Booths
                  </div>
                  <div className="font-mono text-mono-sm text-on-ink-black tabular-nums">
                    36 Total
                  </div>
                </div>
                <div className="bg-ink-surface p-2 rounded">
                  <div className="font-label text-label-sm text-ink-muted">
                    Team
                  </div>
                  <div className="font-mono text-mono-sm text-dusty-teal tabular-nums">
                    12 Members
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Feature 2: Team Collaboration (5 cols) */}
          <article className="lg:col-span-5 bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dusty-teal-deep">
                02 / TEAM COLLABORATION
              </span>
              <h3 className="font-title text-title-lg text-ink-black">
                Team Collaboration
              </h3>
              <p className="font-body text-body-md text-ivory-muted">
                Invite members, manage team roles and coordinate
                responsibilities with Admin, Manager and Member access.
              </p>
            </div>
            <div className="bg-warm-ivory border border-ivory-border rounded p-gutter-md flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 bg-ivory-elevated px-3 py-2 rounded border border-ivory-border">
                <span className="font-body text-body-sm text-ink-black truncate">
                  Maren Lindqvist
                </span>
                <span className="font-label text-label-sm px-2 py-0.5 rounded bg-ink-black text-on-ink-black shrink-0">
                  Admin
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 bg-ivory-elevated px-3 py-2 rounded border border-ivory-border">
                <span className="font-body text-body-sm text-ink-black truncate">
                  David Reyes
                </span>
                <span className="font-label text-label-sm px-2 py-0.5 rounded bg-dusty-teal text-on-dusty-teal shrink-0">
                  Manager
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 bg-ivory-elevated px-3 py-2 rounded border border-ivory-border">
                <span className="font-body text-body-sm text-ink-black truncate">
                  Soraia Alverez
                </span>
                <span className="font-label text-label-sm px-2 py-0.5 rounded bg-ivory-surface text-ivory-muted border border-ivory-border shrink-0">
                  Member
                </span>
              </div>
            </div>
          </article>

          {/* Feature 3: Task Management (5 cols) */}
          <article className="lg:col-span-5 bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dusty-teal-deep">
                03 / TASK MANAGEMENT
              </span>
              <h3 className="font-title text-title-lg text-ink-black">
                Task Management
              </h3>
              <p className="font-body text-body-md text-ivory-muted">
                Create tasks, assign responsibilities, set deadlines, maintain
                checklists and track progress.
              </p>
            </div>
            <div className="bg-warm-ivory border border-ivory-border rounded p-gutter-md flex flex-col gap-2">
              <div className="flex items-center justify-between text-body-sm pb-2 border-b border-ivory-border">
                <span className="font-label text-label-md text-ink-black">
                  Stage Setup Checklist
                </span>
                <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums">
                  3/4
                </span>
              </div>
              <div className="flex items-center gap-2 text-body-sm text-ivory-muted">
                <SquareCheck
                  className="w-4 h-4 text-dusty-teal-deep shrink-0"
                  aria-hidden="true"
                />
                <span>Confirm exhibitor load-in schedule</span>
              </div>
              <div className="flex items-center gap-2 text-body-sm text-ivory-muted">
                <SquareCheck
                  className="w-4 h-4 text-dusty-teal-deep shrink-0"
                  aria-hidden="true"
                />
                <span>Verify podium microphones</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-body-sm text-ink-black">
                <div className="flex items-center gap-2 min-w-0">
                  <Square
                    className="w-4 h-4 text-ink-black shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    Place directional hall signage
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-dusty-teal-deep shrink-0">
                  Oct 13
                </span>
              </div>
            </div>
          </article>

          {/* Feature 4: Team Communication (7 cols) */}
          <article className="lg:col-span-7 bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dusty-teal-deep">
                04 / TEAM COMMUNICATION
              </span>
              <h3 className="font-title text-title-lg text-ink-black">
                Team Communication
              </h3>
              <p className="font-body text-body-md text-ivory-muted max-w-xl">
                Keep team conversations organized within a centralized
                communication workspace.
              </p>
            </div>
            <div className="bg-ink-black border border-ink-border rounded p-gutter-md flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 border-b border-ink-border pb-2">
                <span className="font-mono text-mono-sm text-dusty-teal">
                  #hall-a-operations
                </span>
                <span className="font-label text-label-sm text-ink-muted">
                  Centralized Thread
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded bg-ink-surface-elevated text-on-ink-black flex items-center justify-center font-label text-label-sm shrink-0">
                  DR
                </div>
                <div className="bg-ink-surface rounded px-3 py-2 flex-1">
                  <div className="font-body text-body-sm text-on-ink-black">
                    Booths A-01 through A-08 power drops are tested and ready
                    for exhibitor arrival.
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded bg-dusty-teal text-on-dusty-teal flex items-center justify-center font-label text-label-sm shrink-0">
                  MK
                </div>
                <div className="bg-ink-surface rounded px-3 py-2 flex-1">
                  <div className="font-body text-body-sm text-on-ink-black">
                    Confirmed. Updating the floor checklist now.
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* Feature 5: Booth Management (6 cols) */}
          <article className="lg:col-span-6 bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dusty-teal-deep">
                05 / BOOTH MANAGEMENT
              </span>
              <h3 className="font-title text-title-lg text-ink-black">
                Booth Management
              </h3>
              <p className="font-body text-body-md text-ivory-muted">
                Organize exhibition booths and assign them to the appropriate
                team members or exhibitors.
              </p>
            </div>
            <div className="bg-ivory-elevated border border-ivory-border rounded p-gutter-md grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="p-2.5 rounded bg-ink-black text-on-ink-black">
                <div className="font-mono text-mono-sm text-dusty-teal">
                  B-01
                </div>
                <div className="font-body text-body-sm">Nordic Studio</div>
              </div>
              <div className="p-2.5 rounded bg-ink-black text-on-ink-black">
                <div className="font-mono text-mono-sm text-dusty-teal">
                  B-02
                </div>
                <div className="font-body text-body-sm">Forma Press</div>
              </div>
              <div className="p-2.5 rounded bg-warm-ivory border border-ivory-border text-ink-black">
                <div className="font-mono text-mono-sm text-ivory-muted">
                  B-03
                </div>
                <div className="font-body text-body-sm text-ivory-muted">
                  Unassigned
                </div>
              </div>
            </div>
          </article>

          {/* Feature 6: Visitor & Presentation Management (6 cols) */}
          <article className="lg:col-span-6 bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm text-dusty-teal-deep">
                06 / VISITOR &amp; PRESENTATION MANAGEMENT
              </span>
              <h3 className="font-title text-title-lg text-ink-black">
                Visitor and Presentation Management
              </h3>
              <p className="font-body text-body-md text-ivory-muted">
                Manage visitor registrations through registration links and
                organize presentation and speech schedules.
              </p>
            </div>
            <div className="bg-warm-ivory border border-ivory-border rounded p-gutter-md flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 bg-ivory-elevated px-3 py-2 rounded border border-ivory-border">
                <span className="font-mono text-mono-sm text-ink-black truncate">
                  expoworkspace.app/r/autumn-expo-2026
                </span>
                <span className="font-label text-label-sm px-2 py-0.5 rounded bg-dusty-teal text-on-dusty-teal shrink-0">
                  Active Link
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 px-2 py-1 text-body-sm">
                <span className="font-body text-body-sm text-ink-black truncate">
                  10:00 — Opening Keynote: Spatial Craft
                </span>
                <span className="font-mono text-mono-sm text-ivory-muted shrink-0">
                  Hall A
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
