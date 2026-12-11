"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  IdCard,
  LayoutDashboard,
  LayoutGrid,
  MessageSquare,
  Settings,
  SquareCheck,
  Users,
} from "lucide-react";
import { getExpoByIdOrSlug } from "@/features/expos/api";
import type { Expo } from "@/types/expo";

const SIDEBAR_ITEMS = [
  { label: "Overview", segment: "", icon: LayoutDashboard },
  { label: "Tasks", segment: "/tasks", icon: SquareCheck },
  { label: "Discussion", segment: "/discussion", icon: MessageSquare },
  { label: "Exhibitors & Booths", segment: "/exhibitors", icon: LayoutGrid },
  { label: "Agenda & Stages", segment: "/agenda", icon: CalendarDays },
  { label: "Team", segment: "/team", icon: Users },
  { label: "Registrations", segment: "/registrations", icon: IdCard },
  { label: "Settings", segment: "/settings", icon: Settings },
] as const;

export function ExpoSidebar() {
  const params = useParams<{ expoId: string }>();
  const pathname = usePathname();
  const expoId = params?.expoId;

  const [expo, setExpo] = useState<Expo | null>(null);

  useEffect(() => {
    if (!expoId) return;

    let isMounted = true;

    async function loadExpoSummary() {
      try {
        const data = await getExpoByIdOrSlug(expoId);
        if (isMounted) {
          setExpo(data);
        }
      } catch {
        if (isMounted) {
          setExpo(null);
        }
      }
    }

    void loadExpoSummary();

    function handleExpoUpdated(event: Event) {
      const updated = (event as CustomEvent<Expo>).detail;
      if (updated && updated.id === expoId) {
        setExpo(updated);
      }
    }

    window.addEventListener("expo-updated", handleExpoUpdated);

    return () => {
      isMounted = false;
      window.removeEventListener("expo-updated", handleExpoUpdated);
    };
  }, [expoId]);

  if (!expoId) {
    return null;
  }

  const basePath = `/expos/${expoId}`;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 xl:w-72 shrink-0 flex-col justify-between bg-ink-surface text-on-ink-black border-r border-ink-border p-gutter-md">
        <div className="flex flex-col gap-gutter-lg">
          {/* Back to My Expos */}
          <Link
            href="/expos"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded text-ink-muted hover:text-on-ink-black hover:bg-ink-surface-elevated font-label text-label-md transition-colors duration-150 w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All Expos</span>
          </Link>

          {/* Active Expo Card */}
          <div className="p-3.5 rounded-md bg-ink-black border border-ink-border flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm uppercase text-dusty-teal">
                {expo?.status ?? "Workspace"}
              </span>
              {expo?.myRole && (
                <span className="px-2 py-0.5 rounded bg-ink-surface-elevated border border-ink-border font-mono text-mono-sm text-on-ink-black">
                  {expo.myRole}
                </span>
              )}
            </div>
            <div className="font-title text-title-md text-on-ink-black line-clamp-2">
              {expo?.name ?? "Loading expo..."}
            </div>
            {expo?.venueName && (
              <div className="font-body text-body-sm text-ink-muted truncate">
                {expo.venueName}
              </div>
            )}
          </div>

          {/* Expo Section Links */}
          <nav aria-label="Expo sections" className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-ink-muted px-3 pb-1">
              Workspace
            </span>
            {SIDEBAR_ITEMS.map((item) => {
              const href = `${basePath}${item.segment}`;
              const isActive =
                item.segment === ""
                  ? pathname === basePath
                  : pathname.startsWith(href);
              const Icon = item.icon;

              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded font-label text-label-lg transition-colors duration-150 ease-out ${
                    isActive
                      ? "bg-ink-surface-elevated text-on-ink-black border-l-2 border-dusty-teal"
                      : "text-ink-muted hover:text-on-ink-black hover:bg-ink-surface-elevated/60"
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? "text-dusty-teal" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Public Page Shortcut (when expo is non-Draft) */}
        {expo && expo.status !== "Draft" && (
          <div className="pt-gutter-md border-t border-ink-border">
            <Link
              href={`/public/expos/${expo.slug}`}
              className="w-full inline-flex items-center justify-between px-3 py-2 rounded bg-ink-black border border-ink-border text-ink-muted hover:text-dusty-teal hover:border-dusty-teal/70 font-label text-label-md transition-colors duration-150"
            >
              <span>View Public Page</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        )}
      </aside>

      {/* Mobile / Tablet Compact Expo Header + Horizontal Tabs */}
      <div className="lg:hidden bg-ink-surface text-on-ink-black border-b border-ink-border">
        <div className="px-gutter-md sm:px-gutter-lg py-3 flex items-center justify-between gap-3 border-b border-ink-border/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/expos"
              aria-label="Back to All Expos"
              className="inline-flex items-center justify-center w-8 h-8 rounded border border-ink-border bg-ink-black text-ink-muted hover:text-on-ink-black shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <div className="font-title text-title-md text-on-ink-black truncate">
                {expo?.name ?? "Expo Workspace"}
              </div>
              {expo?.venueName && (
                <div className="font-body text-body-sm text-ink-muted truncate">
                  {expo.venueName}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {expo?.status && (
              <span className="px-2 py-0.5 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-sm">
                {expo.status}
              </span>
            )}
            {expo?.myRole && (
              <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-ink-black border border-ink-border font-mono text-mono-sm text-on-ink-black">
                {expo.myRole}
              </span>
            )}
          </div>
        </div>

        <nav
          aria-label="Expo sections mobile"
          className="px-gutter-md sm:px-gutter-lg py-2 flex items-center gap-1.5 overflow-x-auto"
        >
          {SIDEBAR_ITEMS.map((item) => {
            const href = `${basePath}${item.segment}`;
            const isActive =
              item.segment === ""
                ? pathname === basePath
                : pathname.startsWith(href);
            const Icon = item.icon;

            return (
              <Link
                key={href}
                href={href}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? "bg-dusty-teal text-on-dusty-teal"
                    : "text-ink-muted hover:text-on-ink-black hover:bg-ink-surface-elevated"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
