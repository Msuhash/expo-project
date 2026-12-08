import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  IdCard,
  LayoutDashboard,
  LayoutGrid,
  MessageSquare,
  SquareCheck,
  Users,
} from "lucide-react";

const DASHBOARD_STATS = [
  {
    label: "Task Completion",
    value: "75%",
    meta: "18 of 24",
    widthClass: "w-3/4",
  },
  {
    label: "Booths Assigned",
    value: "38 / 42",
    meta: "4 Open",
    widthClass: "w-[90%]",
  },
  {
    label: "Visitor Registrations",
    value: "1,284",
    meta: "Link Active",
    widthClass: "w-4/5",
  },
] as const;

const CHECKLIST_ITEMS = [
  {
    title: "Confirm Hall A electrical layout",
    status: "Done",
    done: true,
    highlight: false,
  },
  {
    title: "Assign exhibitor badges for Booths B-01 to B-12",
    status: "Due Today",
    done: false,
    highlight: true,
  },
  {
    title: "Publish keynote stage audio check times",
    status: "Oct 12",
    done: false,
    highlight: false,
  },
] as const;

const TEAM_MEMBERS = [
  {
    initials: "MK",
    name: "Maren Lindqvist",
    role: "Admin",
    avatarClass: "bg-dusty-teal text-on-dusty-teal",
    badgeClass: "bg-ink-black text-dusty-teal",
  },
  {
    initials: "DR",
    name: "David Reyes",
    role: "Manager",
    avatarClass: "bg-ink-surface-elevated text-on-ink-black",
    badgeClass: "bg-ink-surface-elevated text-on-ink-black",
  },
  {
    initials: "SA",
    name: "Soraia Alverez",
    role: "Member",
    avatarClass: "bg-ink-surface-elevated text-on-ink-black",
    badgeClass: "bg-ink-surface-elevated text-ink-muted",
  },
] as const;

const PRESENTATIONS = [
  {
    time: "09:30",
    title: "Timber Structures in Urban Halls",
    location: "Main Stage",
  },
  {
    time: "11:15",
    title: "Acoustic Zoning for Indoor Venues",
    location: "Room B2",
  },
] as const;

const BOOTHS = [
  { code: "A-01", occupant: "Kvadrat", assigned: true },
  { code: "A-02", occupant: "Artek", assigned: true },
  { code: "A-03", occupant: "Open", assigned: false },
  { code: "A-04", occupant: "Vipp", assigned: true },
] as const;

export function HeroSection() {
  return (
    <section className="pt-14 pb-20 md:pt-24 md:pb-28 border-b border-ivory-border">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
        {/* Hero Copy */}
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-gutter-lg mb-12 md:mb-16">
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            THE WORKSPACE FOR MODERN EXHIBITIONS
          </span>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink-black text-balance">
            Bring Every Part of Your Expo Into{" "}
            <span className="text-dusty-teal-deep underline decoration-dusty-teal decoration-4 underline-offset-8">
              One Workspace
            </span>
            .
          </h1>

          <p className="font-body text-body-lg text-ivory-muted max-w-2xl text-pretty">
            From team coordination to booth assignments and visitor
            registrations, manage your entire exhibition from one organized
            workspace.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-2 w-full sm:w-auto">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black"
            >
              Get Started
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded border border-ink-black text-ink-black bg-transparent font-label text-label-lg transition-colors duration-150 ease-out hover:bg-ink-black hover:text-on-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black"
            >
              Explore Features
            </a>
          </div>

          <p className="font-body text-body-sm text-ivory-muted flex items-center gap-2">
            <span
              className="inline-block w-2 h-2 rounded-full bg-dusty-teal shrink-0"
              aria-hidden="true"
            />
            Everything your exhibition team needs, in one place.
          </p>
        </div>

        {/* Hero Visual: Dark Ink Black Product Dashboard Mockup */}
        <div className="bg-ink-black border border-ink-border rounded-lg overflow-hidden shadow-2xl">
          {/* Top App Bar */}
          <div className="bg-ink-surface border-b border-ink-border px-gutter-md sm:px-gutter-lg py-3.5 flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-ink-border" />
                <span className="w-2.5 h-2.5 rounded-full bg-ink-border" />
                <span className="w-2.5 h-2.5 rounded-full bg-ink-border" />
              </div>
              <div className="h-4 w-px bg-ink-border mx-1 hidden sm:block shrink-0" />
              <span className="font-label text-label-md text-on-ink-black truncate">
                Autumn Architecture &amp; Design Expo 2026
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-dusty-teal text-on-dusty-teal shrink-0">
                <span className="font-label text-label-sm">Active Expo</span>
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline font-mono text-mono-sm text-ink-muted tabular-nums whitespace-nowrap">
                Oct 14–16 • Hall A &amp; B
              </span>
              <div className="w-7 h-7 rounded bg-ink-surface-elevated border border-ink-border flex items-center justify-center text-on-ink-black font-label text-label-md">
                MK
              </div>
            </div>
          </div>

          {/* App Body: Sidebar + Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Sidebar Navigation */}
            <aside className="lg:col-span-3 bg-ink-surface border-b lg:border-b-0 lg:border-r border-ink-border p-gutter-md flex flex-col justify-between gap-gutter-lg">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-ink-muted px-3 py-2">
                  Workspace
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1">
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded bg-ink-surface-elevated text-on-ink-black border-l-2 border-dusty-teal">
                    <LayoutDashboard
                      className="w-[18px] h-[18px] text-dusty-teal shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-label text-label-lg">
                      Expo Overview
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded text-ink-muted">
                    <div className="flex items-center gap-2.5">
                      <SquareCheck
                        className="w-[18px] h-[18px] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-body text-body-sm">
                        Task Progress
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-on-ink-black tabular-nums">
                      18/24
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded text-ink-muted">
                    <div className="flex items-center gap-2.5">
                      <MessageSquare
                        className="w-[18px] h-[18px] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-body text-body-sm">
                        Team Channels
                      </span>
                    </div>
                    <span
                      className="w-2 h-2 rounded-full bg-dusty-teal shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded text-ink-muted">
                    <LayoutGrid
                      className="w-[18px] h-[18px] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-sm">
                      Booth Allocation
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded text-ink-muted">
                    <Users
                      className="w-[18px] h-[18px] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-sm">Team Members</span>
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded text-ink-muted">
                    <CalendarDays
                      className="w-[18px] h-[18px] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-sm">Presentations</span>
                  </div>
                  <div className="flex items-center gap-2.5 px-3 py-2 rounded text-ink-muted">
                    <IdCard
                      className="w-[18px] h-[18px] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-sm">Visitor Links</span>
                  </div>
                </div>
              </div>

              {/* Active Venue Info Card */}
              <div className="p-3 rounded bg-ink-black border border-ink-border flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-dusty-teal">
                  Active Venue
                </span>
                <span className="font-title text-title-md text-on-ink-black">
                  North Pavilion
                </span>
                <span className="font-body text-body-sm text-ink-muted">
                  42 Booths • 3 Stages
                </span>
              </div>
            </aside>

            {/* Main Dashboard Canvas */}
            <div className="lg:col-span-9 p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-lg bg-ink-black">
              {/* Active Expo Summary Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                {DASHBOARD_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="p-gutter-md rounded-md bg-ink-surface border border-ink-border flex flex-col gap-1"
                  >
                    <span className="font-label text-label-sm uppercase text-ink-muted">
                      {stat.label}
                    </span>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-body text-headline-md text-on-ink-black tabular-nums">
                        {stat.value}
                      </span>
                      <span className="font-mono text-mono-sm text-dusty-teal tabular-nums">
                        {stat.meta}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-ink-surface-elevated mt-2 overflow-hidden">
                      <div
                        className={`h-full bg-dusty-teal rounded-full ${stat.widthClass}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Middle Grid: Task Progress + Team Members */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
                {/* Task Progress */}
                <div className="md:col-span-7 p-gutter-md rounded-md bg-ink-surface border border-ink-border flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 border-b border-ink-border pb-2.5">
                    <span className="font-title text-title-md text-on-ink-black">
                      Task Progress
                    </span>
                    <span className="font-label text-label-sm text-dusty-teal uppercase">
                      Active Checklist
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {CHECKLIST_ITEMS.map((item) => (
                      <div
                        key={item.title}
                        className="flex items-center justify-between gap-3 p-2.5 rounded bg-ink-black border border-ink-border"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.done ? (
                            <CheckCircle2
                              className="w-[18px] h-[18px] text-dusty-teal shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="w-[18px] h-[18px] text-ink-muted shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="font-body text-body-sm text-on-ink-black truncate">
                            {item.title}
                          </span>
                        </div>
                        <span
                          className={`font-mono text-mono-sm shrink-0 ${
                            item.highlight ? "text-dusty-teal" : "text-ink-muted"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Team Members */}
                <div className="md:col-span-5 p-gutter-md rounded-md bg-ink-surface border border-ink-border flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 border-b border-ink-border pb-2.5">
                    <span className="font-title text-title-md text-on-ink-black">
                      Team Members
                    </span>
                    <span className="font-mono text-mono-sm text-ink-muted">
                      8 Active
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {TEAM_MEMBERS.map((member) => (
                      <div
                        key={member.name}
                        className="flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-7 h-7 rounded flex items-center justify-center font-label text-label-md shrink-0 ${member.avatarClass}`}
                          >
                            {member.initials}
                          </div>
                          <div className="font-body text-body-sm text-on-ink-black truncate">
                            {member.name}
                          </div>
                        </div>
                        <span
                          className={`font-label text-label-sm px-2 py-0.5 rounded shrink-0 ${member.badgeClass}`}
                        >
                          {member.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Grid: Upcoming Presentations + Booth Allocation Overview */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md">
                {/* Upcoming Presentations */}
                <div className="md:col-span-6 p-gutter-md rounded-md bg-ink-surface border border-ink-border flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 border-b border-ink-border pb-2.5">
                    <span className="font-title text-title-md text-on-ink-black">
                      Upcoming Presentations
                    </span>
                    <span className="font-mono text-mono-sm text-dusty-teal">
                      Day 01
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {PRESENTATIONS.map((session) => (
                      <div
                        key={session.title}
                        className="flex items-center justify-between gap-3 text-body-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-mono-sm text-dusty-teal tabular-nums shrink-0">
                            {session.time}
                          </span>
                          <span className="font-body text-body-sm text-on-ink-black truncate">
                            {session.title}
                          </span>
                        </div>
                        <span className="font-body text-body-sm text-ink-muted shrink-0">
                          {session.location}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Booth Allocation Overview */}
                <div className="md:col-span-6 p-gutter-md rounded-md bg-ink-surface border border-ink-border flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 border-b border-ink-border pb-2.5">
                    <span className="font-title text-title-md text-on-ink-black">
                      Booth Allocation Overview
                    </span>
                    <span className="font-mono text-mono-sm text-ink-muted">
                      Hall A
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {BOOTHS.map((booth) => (
                      <div
                        key={booth.code}
                        className={`p-2 rounded bg-ink-black border text-center ${
                          booth.assigned
                            ? "border-dusty-teal"
                            : "border-ink-border"
                        }`}
                      >
                        <div
                          className={`font-mono text-mono-sm ${
                            booth.assigned
                              ? "text-dusty-teal"
                              : "text-ink-muted"
                          }`}
                        >
                          {booth.code}
                        </div>
                        <div
                          className={`font-body text-body-sm truncate ${
                            booth.assigned
                              ? "text-on-ink-black"
                              : "text-ink-muted"
                          }`}
                        >
                          {booth.occupant}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
