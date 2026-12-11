import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ExternalLink,
  MapPin,
  Trash2,
  Users,
} from "lucide-react";
import { formatDateRange } from "@/lib/format";
import type { Expo, ExpoRole, ExpoStatus } from "@/types/expo";

const STATUS_BADGE_STYLES: Record<ExpoStatus, string> = {
  Draft: "bg-ink-surface-elevated text-ink-muted border-ink-border",
  Published: "bg-dusty-teal text-on-dusty-teal border-dusty-teal",
  Ongoing: "bg-dusty-teal-soft text-dusty-teal-deep border-dusty-teal",
  Completed: "bg-ink-surface text-on-ink-black border-ink-border",
  Cancelled: "bg-red-950/80 text-red-200 border-red-800/70",
};

const ROLE_BADGE_STYLES: Record<ExpoRole, string> = {
  Admin: "bg-ink-black text-dusty-teal border-dusty-teal/50",
  Manager: "bg-ivory-surface text-ink-black border-ivory-border",
  Member: "bg-ivory-elevated text-ivory-muted border-ivory-border",
};

interface ExpoCardProps {
  expo: Expo;
  onDelete?: (expo: Expo) => void;
}

export function ExpoCard({ expo, onDelete }: ExpoCardProps) {
  const dateRange = formatDateRange(expo.startAt, expo.endAt);
  const canViewPublic = expo.status !== "Draft";
  const canDeleteDraft =
    expo.status === "Draft" && expo.myRole === "Admin" && Boolean(onDelete);

  return (
    <article className="group h-full bg-ivory-elevated border border-ivory-border rounded-md overflow-hidden flex flex-col justify-between transition-colors duration-150 ease-out hover:border-ink-black">
      <div>
        {/* Architectural Ink Black Card Header */}
        <div className="bg-ink-black text-on-ink-black px-gutter-lg py-3.5 border-b border-ink-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded border font-label text-label-sm shrink-0 ${STATUS_BADGE_STYLES[expo.status]}`}
            >
              {expo.status === "Ongoing" && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-dusty-teal-deep"
                  aria-hidden="true"
                />
              )}
              <span>{expo.status}</span>
            </span>

            <span className="font-mono text-mono-sm text-ink-muted truncate">
              /{expo.slug}
            </span>
          </div>

          {expo.myRole && (
            <span
              className={`px-2 py-0.5 rounded border font-label text-label-sm shrink-0 ${ROLE_BADGE_STYLES[expo.myRole]}`}
            >
              {expo.myRole}
            </span>
          )}
        </div>

        {/* Main Card Body */}
        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <Link
              href={`/expos/${expo.id}`}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black rounded"
            >
              <h2 className="font-headline text-title-lg text-ink-black group-hover:text-dusty-teal-deep transition-colors duration-150 line-clamp-2">
                {expo.name}
              </h2>
            </Link>

            <p className="font-body text-body-sm text-ivory-muted line-clamp-2 min-h-[40px]">
              {expo.description?.trim() ||
                "Centralized indoor exhibition workspace for team tasks, booths, stages, and registrations."}
            </p>
          </div>

          {/* Key Metadata */}
          <div className="flex flex-col gap-2 pt-2 border-t border-ivory-border/70">
            <div className="flex items-center gap-2 text-body-sm text-ink-black">
              <CalendarDays
                className="w-4 h-4 text-dusty-teal-deep shrink-0"
                aria-hidden="true"
              />
              <span className="font-mono text-mono-sm tabular-nums truncate">
                {dateRange}
              </span>
            </div>

            <div className="flex items-center gap-2 text-body-sm text-ivory-muted">
              <MapPin
                className="w-4 h-4 text-ink-black shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">
                {expo.venueName} — {expo.venueAddress}
              </span>
            </div>

            <div className="flex items-center gap-2 text-body-sm text-ivory-muted">
              <Users
                className="w-4 h-4 text-ink-black shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">
                {expo.registrationEnabled
                  ? "Visitor registration open"
                  : "Registration disabled"}
                {expo.capacity ? ` • Cap ${expo.capacity}` : ""}
              </span>
            </div>
          </div>

          {/* Categories */}
          {expo.categories.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {expo.categories.slice(0, 3).map((category) => (
                <span
                  key={category.id}
                  className="px-2 py-0.5 rounded bg-warm-ivory border border-ivory-border font-mono text-[11px] text-ivory-muted"
                >
                  {category.name}
                </span>
              ))}
              {expo.categories.length > 3 && (
                <span className="px-2 py-0.5 rounded bg-warm-ivory border border-ivory-border font-mono text-[11px] text-ivory-muted">
                  +{expo.categories.length - 3}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="px-gutter-lg py-3.5 bg-ivory-surface border-t border-ivory-border flex items-center justify-between gap-3">
        {canViewPublic ? (
          <Link
            href={`/public/expos/${expo.slug}`}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-ivory-muted hover:text-ink-black transition-colors duration-150"
          >
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Public Page</span>
          </Link>
        ) : canDeleteDraft ? (
          <button
            type="button"
            onClick={() => onDelete?.(expo)}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-red-700 hover:text-red-900 transition-colors duration-150"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete Draft</span>
          </button>
        ) : (
          <span className="font-mono text-mono-sm text-ivory-muted">
            Private Draft
          </span>
        )}

        <Link
          href={`/expos/${expo.id}`}
          className="inline-flex items-center gap-1.5 font-label text-label-lg text-dusty-teal-deep hover:text-ink-black transition-colors duration-150"
        >
          <span>Open Workspace</span>
          <ArrowRight
            className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
