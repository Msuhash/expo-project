"use client";

import { useEffect, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarDays, LayoutGrid, Users } from "lucide-react";
import { useAuth } from "@/context/auth-context";

const WORKSPACE_HIGHLIGHTS = [
  {
    icon: Users,
    title: "Team & Role Accountability",
    description: "Admin, Manager, and Member ownership.",
  },
  {
    icon: LayoutGrid,
    title: "Exhibitors & Booth Floorplan",
    description: "Manage zones, exhibitors, and booth assignments.",
  },
  {
    icon: CalendarDays,
    title: "Agenda & Visitor Links",
    description: "Run stage schedules and live registrations.",
  },
] as const;

export default function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/expos");
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-warm-ivory text-on-warm-ivory font-body antialiased selection:bg-dusty-teal selection:text-on-dusty-teal">
      {/* Compact Brand Header for Mobile / Tablet */}
      <header className="lg:hidden sticky top-0 z-30 bg-warm-ivory border-b border-ivory-border px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-3 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black"
        >
          <Image
            src="/landing_logo.png"
            alt="Expo Workspace logo"
            width={862}
            height={595}
            priority
            className="h-8 w-[46px] rounded border border-ivory-border bg-[#f7f2e7] object-cover shrink-0"
          />
          <span className="font-title text-title-md text-ink-black tracking-tight">
            Expo Workspace
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-black hover:text-dusty-teal-deep transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Home</span>
        </Link>
      </header>

      {/* Split Workspace: Fixed Left Overview + Independent Scrollable Right Form */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Side: Fixed Non-Scrollable Editorial Panel */}
        <aside className="order-2 lg:order-1 lg:col-span-5 xl:col-span-6 lg:h-full lg:overflow-hidden bg-ink-black text-on-ink-black border-t lg:border-t-0 lg:border-r border-ink-border p-gutter-lg sm:p-gutter-xl lg:p-10 xl:p-12 flex flex-col justify-between gap-6">
          {/* Desktop Brand Header */}
          <div className="hidden lg:flex items-center justify-between gap-4 shrink-0">
            <Link
              href="/"
              className="flex items-center gap-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty-teal"
            >
              <Image
                src="/landing_logo.png"
                alt="Expo Workspace logo"
                width={862}
                height={595}
                priority
                className="h-9 w-[52px] rounded border border-ink-border bg-[#f7f2e7] object-cover shrink-0"
              />
              <span className="font-title text-title-md text-on-ink-black tracking-tight">
                Expo Workspace
              </span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-ink-muted hover:text-dusty-teal transition-colors duration-150 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Landing</span>
            </Link>
          </div>

          {/* Compact Editorial Value Proposition */}
          <div className="flex flex-col gap-gutter-md max-w-lg my-auto">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase text-dusty-teal">
                INDOOR EXHIBITION MANAGEMENT
              </span>
              <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg text-on-ink-black text-balance">
                Every Expo. Every Task.{" "}
                <span className="text-dusty-teal underline decoration-dusty-teal/70 decoration-2 underline-offset-4">
                  One Workspace
                </span>
                .
              </h2>
            </div>

            <p className="font-body text-body-md text-ink-muted text-pretty">
              Coordinate teams, tasks, exhibitor booths, presentation stages,
              and visitor registrations in one calm operational hub.
            </p>

            <div className="flex flex-col gap-2.5 pt-1">
              {WORKSPACE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-md bg-ink-surface border border-ink-border"
                  >
                    <div className="w-8 h-8 rounded bg-ink-surface-elevated border border-ink-border flex items-center justify-center shrink-0">
                      <Icon
                        className="w-4 h-4 text-dusty-teal"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-title text-body-md font-semibold text-on-ink-black truncate">
                        {item.title}
                      </div>
                      <div className="font-body text-body-sm text-ink-muted truncate">
                        {item.description}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Editorial Strip */}
          <div className="pt-gutter-md border-t border-ink-border flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span className="font-body text-body-sm text-ink-muted">
              © 2026 Expo Workspace
            </span>
            <span className="font-mono text-mono-sm text-dusty-teal">
              Admin • Manager • Member
            </span>
          </div>
        </aside>

        {/* Right Side: Independently Scrollable Form Container */}
        <main className="order-1 lg:order-2 lg:col-span-7 xl:col-span-6 lg:h-full lg:overflow-y-auto bg-warm-ivory px-gutter-md sm:px-gutter-lg lg:px-12 py-8 sm:py-10 lg:py-12">
          <div className="min-h-full w-full flex items-center justify-center">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
