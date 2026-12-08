import {
  CalendarX2,
  ClipboardX,
  Grid2x2X,
  MessageSquare,
  UserX,
} from "lucide-react";

const CHALLENGES = [
  {
    icon: MessageSquare,
    text: "Scattered team communication across disconnected chats and emails.",
  },
  {
    icon: ClipboardX,
    text: "Unclear task ownership when deadlines approach.",
  },
  {
    icon: Grid2x2X,
    text: "Disorganized booth assignments tracked in static spreadsheets.",
  },
  {
    icon: UserX,
    text: "Difficult visitor coordination without unified registration links.",
  },
  {
    icon: CalendarX2,
    text: "Overlapping event schedules for presentations and stage sessions.",
  },
] as const;

export function ProblemSolutionSection() {
  return (
    <section
      id="about"
      className="py-16 md:py-28 border-b border-ivory-border scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Challenges */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
                WHY EXPO WORKSPACE
              </span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-ink-black text-balance">
                Great exhibitions need more than great planning.
              </h2>
            </div>

            <p className="font-body text-body-lg text-ivory-muted text-pretty">
              Running an indoor exhibition means coordinating people, physical
              spaces, and live schedules at once. Without a shared system,
              critical details slip through the cracks.
            </p>

            <ul className="flex flex-col gap-3 pt-2">
              {CHALLENGES.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.text}
                    className="flex items-start gap-3 p-3.5 rounded-md bg-ivory-surface border border-ivory-border"
                  >
                    <Icon
                      className="w-5 h-5 text-ink-black mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-md text-ink-black">
                      {item.text}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right Column: Centralized Solution */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="bg-ink-black text-on-ink-black rounded-lg p-gutter-lg sm:p-gutter-xl md:p-12 border border-ink-border flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between border-b border-ink-border pb-4">
                <span className="font-label text-label-sm uppercase text-dusty-teal">
                  The Centralized Solution
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full bg-dusty-teal shrink-0"
                  aria-hidden="true"
                />
              </div>

              <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-ink-black text-balance">
                Every Expo. Every Task. Every Team Member. One Workspace.
              </h3>

              <p className="font-body text-body-md text-ink-muted text-pretty">
                Expo Workspace brings your exhibition details, team roles, task
                checklists, internal conversations, booth allocations, visitor
                registrations, and presentation schedules together in one
                structured place—giving organizers complete visibility from
                initial setup to show day.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-4 border-t border-ink-border">
                <div className="p-gutter-md rounded bg-ink-surface border border-ink-border">
                  <span className="font-title text-title-md text-dusty-teal block mb-1">
                    Unified Control
                  </span>
                  <span className="font-body text-body-sm text-ink-muted">
                    Every expo activity anchored to one shared workspace.
                  </span>
                </div>
                <div className="p-gutter-md rounded bg-ink-surface border border-ink-border">
                  <span className="font-title text-title-md text-dusty-teal block mb-1">
                    Clear Ownership
                  </span>
                  <span className="font-body text-body-sm text-ink-muted">
                    Defined Admin, Manager, and Member accountability.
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
