import { ShieldCheck, User, UserCog } from "lucide-react";

export function TeamRolesSection() {
  return (
    <section className="py-16 md:py-28 border-b border-ivory-border">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div className="max-w-2xl mb-12 md:mb-14 flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            TEAM &amp; ROLE MANAGEMENT
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-ink-black text-balance">
            Everyone knows what they&apos;re responsible for.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {/* Admin Card */}
          <article className="h-full bg-ink-black text-on-ink-black border border-ink-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase text-dusty-teal">
                  Role 01
                </span>
                <ShieldCheck
                  className="w-[22px] h-[22px] text-dusty-teal shrink-0"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-headline text-headline-md text-on-ink-black">
                Admin
              </h3>
              <p className="font-body text-body-md text-ink-muted">
                Creates and manages the expo workspace, invites team members and
                controls role assignments.
              </p>
            </div>
            <div className="pt-gutter-md border-t border-ink-border">
              <span className="font-mono text-mono-sm text-dusty-teal">
                Workspace &amp; Role Control
              </span>
            </div>
          </article>

          {/* Manager Card */}
          <article className="h-full bg-ivory-surface border-2 border-dusty-teal rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
                  Role 02
                </span>
                <UserCog
                  className="w-[22px] h-[22px] text-ink-black shrink-0"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-headline text-headline-md text-ink-black">
                Manager
              </h3>
              <p className="font-body text-body-md text-ivory-muted">
                Helps coordinate the team and manage assigned operational
                responsibilities.
              </p>
            </div>
            <div className="pt-gutter-md border-t border-ivory-border">
              <span className="font-mono text-mono-sm text-ink-black">
                Team &amp; Operations Coordination
              </span>
            </div>
          </article>

          {/* Member Card */}
          <article className="h-full bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase text-ivory-muted">
                  Role 03
                </span>
                <User
                  className="w-[22px] h-[22px] text-ink-black shrink-0"
                  aria-hidden="true"
                />
              </div>
              <h3 className="font-headline text-headline-md text-ink-black">
                Member
              </h3>
              <p className="font-body text-body-md text-ivory-muted">
                Participates in tasks, team communication and exhibition
                activities.
              </p>
            </div>
            <div className="pt-gutter-md border-t border-ivory-border">
              <span className="font-mono text-mono-sm text-ivory-muted">
                Tasks &amp; Exhibition Execution
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
