"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Compass,
  FolderKanban,
  MapPin,
  RefreshCw,
  Tag,
  TicketCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { getExpoByIdOrSlug } from "@/features/expos/api";
import { getPublicExpoInfo } from "@/features/registrations/api";
import { ApiError } from "@/lib/api-client";
import { formatDateRange, formatDateShort, formatDateTime } from "@/lib/format";
import type { Expo, ExpoStatus } from "@/types/expo";
import type { PublicExpoRegistrationInfo } from "@/types/registration";

const STATUS_BADGE_STYLES: Record<ExpoStatus, string> = {
  Draft: "bg-ink-surface-elevated text-ink-muted border-ink-border",
  Published: "bg-dusty-teal text-on-dusty-teal border-dusty-teal",
  Ongoing: "bg-dusty-teal-soft text-dusty-teal-deep border-dusty-teal",
  Completed: "bg-ink-surface text-ink-muted border-ink-border",
  Cancelled: "bg-red-950/80 text-red-200 border-red-800/70",
};

function getClosedRegistrationLabel(
  expo: Expo,
  publicInfo: PublicExpoRegistrationInfo | null,
): string {
  if (expo.status === "Completed") return "Event Completed";
  if (expo.status === "Ongoing") return "Event Live — Registration Closed";
  if (expo.status === "Cancelled") return "Event Cancelled";
  if (!expo.registrationEnabled) return "Registration Disabled";
  if (publicInfo && publicInfo.remainingSpots === 0) {
    return "Capacity Reached";
  }
  if (
    expo.registrationDeadline &&
    new Date() > new Date(expo.registrationDeadline)
  ) {
    return "Registration Deadline Passed";
  }
  return "Registration Closed";
}

export default function PublicExpoDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [expo, setExpo] = useState<Expo | null>(null);
  const [publicInfo, setPublicInfo] =
    useState<PublicExpoRegistrationInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);

  const loadExpoDetail = useCallback(async () => {
    if (!slug) return;
    setIsLoading(true);
    setErrorMessage(null);
    setCoverFailed(false);

    try {
      const [expoData, registrationInfo] = await Promise.all([
        getExpoByIdOrSlug(slug),
        getPublicExpoInfo(slug).catch(() => null),
      ]);
      setExpo(expoData);
      setPublicInfo(registrationInfo);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(
          error.messages[0] ?? "This expo could not be found or is private.",
        );
      } else {
        setErrorMessage("Unable to load exhibition details.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!slug) return;

    let isMounted = true;

    async function fetchInitial() {
      try {
        const [expoData, registrationInfo] = await Promise.all([
          getExpoByIdOrSlug(slug),
          getPublicExpoInfo(slug).catch(() => null),
        ]);
        if (isMounted) {
          setExpo(expoData);
          setPublicInfo(registrationInfo);
          setErrorMessage(null);
        }
      } catch (error) {
        if (isMounted) {
          if (error instanceof ApiError) {
            setErrorMessage(
              error.messages[0] ?? "This expo could not be found or is private.",
            );
          } else {
            setErrorMessage("Unable to load exhibition details.");
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchInitial();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-10 sm:py-14 flex flex-col gap-6">
        <div className="h-6 w-40 rounded bg-ivory-surface animate-pulse" />
        <div className="h-64 rounded-lg bg-ink-surface animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
          <div className="lg:col-span-8 h-56 rounded-md bg-ivory-surface animate-pulse" />
          <div className="lg:col-span-4 h-56 rounded-md bg-ivory-surface animate-pulse" />
        </div>
      </div>
    );
  }

  if (errorMessage || !expo) {
    return (
      <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg py-14">
        <EmptyState
          icon={<Compass className="w-5 h-5" aria-hidden="true" />}
          eyebrow="EXPO UNAVAILABLE"
          title="Expo not found or private"
          description={
            errorMessage ??
            "This exhibition may be in draft mode or does not exist."
          }
          action={
            <>
              <Link
                href="/public/expos"
                className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg hover:bg-dusty-teal-deep hover:text-on-ink-black transition-colors duration-150"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Explore Expos</span>
              </Link>
              <button
                type="button"
                onClick={() => void loadExpoDetail()}
                className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded border border-ink-black text-ink-black font-label text-label-lg hover:bg-ink-black hover:text-on-ink-black transition-colors duration-150"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </>
          }
        />
      </div>
    );
  }

  const canRegister = Boolean(publicInfo?.isRegistrationOpen);
  const remainingSpots = publicInfo?.remainingSpots ?? null;
  const creatorLabel =
    expo.createdBy?.displayName || expo.createdBy?.username || "Expo Organizer";
  const creatorInitial = creatorLabel.trim().charAt(0).toUpperCase() || "E";

  return (
    <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-8 sm:py-12 flex flex-col gap-8">
      {/* Back Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/public/expos"
          className="inline-flex items-center gap-2 font-label text-label-lg text-ink-black hover:text-dusty-teal-deep transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Explore Expos</span>
        </Link>

        {expo.myRole && (
          <Link
            href={`/expos/${expo.id}`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-ink-black text-on-ink-black border border-ink-border hover:border-dusty-teal font-label text-label-md transition-colors duration-150"
          >
            <FolderKanban
              className="w-4 h-4 text-dusty-teal"
              aria-hidden="true"
            />
            <span>Open Workspace ({expo.myRole})</span>
          </Link>
        )}
      </div>

      {/* Editorial Ink Black Hero Banner */}
      <section className="bg-ink-black text-on-ink-black border border-ink-border rounded-lg overflow-hidden">
        {expo.coverImageUrl && !coverFailed && (
          <div className="h-48 sm:h-64 w-full bg-ink-surface border-b border-ink-border overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={expo.coverImageUrl}
              alt={`${expo.name} cover`}
              onError={() => setCoverFailed(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-gutter-lg sm:p-gutter-xl lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Hero Copy */}
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded border font-label text-label-sm ${STATUS_BADGE_STYLES[expo.status]}`}
              >
                {expo.status === "Ongoing" && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-dusty-teal-deep"
                    aria-hidden="true"
                  />
                )}
                <span>{expo.status}</span>
              </span>
              <span className="font-mono text-mono-sm text-ink-muted">
                /{expo.slug}
              </span>
            </div>

            <h1 className="font-display text-display-md-mobile sm:text-display-md text-on-ink-black text-balance">
              {expo.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body-md text-ink-muted">
              <span className="inline-flex items-center gap-2 text-on-ink-black">
                <CalendarDays
                  className="w-4 h-4 text-dusty-teal shrink-0"
                  aria-hidden="true"
                />
                <span className="font-mono text-mono-sm">
                  {formatDateRange(expo.startAt, expo.endAt)}
                </span>
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin
                  className="w-4 h-4 text-dusty-teal shrink-0"
                  aria-hidden="true"
                />
                <span>{expo.venueName}</span>
              </span>
            </div>

            {expo.categories.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {expo.categories.map((cat) => (
                  <span
                    key={cat.id}
                    className="px-2.5 py-1 rounded bg-ink-surface border border-ink-border font-mono text-mono-sm text-ink-muted"
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Right Registration Action Box */}
          <div className="lg:col-span-4 bg-ink-surface border border-ink-border rounded-md p-gutter-lg flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-ink-border">
              <span className="font-label text-label-sm uppercase text-dusty-teal">
                VISITOR PASS
              </span>
              <TicketCheck
                className="w-4 h-4 text-dusty-teal shrink-0"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-title text-title-md text-on-ink-black">
                {canRegister
                  ? "Registration is Open"
                  : getClosedRegistrationLabel(expo, publicInfo)}
              </span>
              <span className="font-body text-body-sm text-ink-muted">
                {canRegister
                  ? remainingSpots !== null
                    ? `${remainingSpots} visitor spot${remainingSpots === 1 ? "" : "s"} remaining`
                    : "Open registration — reserve your spot online"
                  : "Browse the schedule and venue details below."}
              </span>
            </div>

            {canRegister ? (
              <Link
                href={`/public/expos/${expo.slug}/register`}
                className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg hover:bg-dusty-teal-deep hover:text-on-ink-black transition-colors duration-150"
              >
                <span>Register as Visitor</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <div className="w-full py-2.5 px-3 rounded border border-ink-border bg-ink-black text-center font-label text-label-md text-ink-muted">
                {getClosedRegistrationLabel(expo, publicInfo)}
              </div>
            )}

            {expo.registrationDeadline && (
              <p className="font-mono text-[11px] text-ink-muted text-center">
                Deadline: {formatDateTime(expo.registrationDeadline)}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        {/* Left: About, Schedule, Venue */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          <section className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-ink-black border-b border-ivory-border pb-3">
              About This Exhibition
            </h2>
            <p className="font-body text-body-md text-ivory-muted whitespace-pre-line text-pretty">
              {expo.description?.trim() ||
                "Join exhibitors, speakers, and visitors at this indoor exhibition. Check back for full program announcements and booth highlights."}
            </p>
          </section>

          <section className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-ink-black border-b border-ivory-border pb-3">
              Schedule &amp; Venue
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-md rounded bg-ivory-surface border border-ivory-border">
                <div className="flex items-center gap-1.5 font-label text-label-sm uppercase text-ivory-muted mb-1">
                  <CalendarDays
                    className="w-3.5 h-3.5 text-dusty-teal-deep"
                    aria-hidden="true"
                  />
                  <span>Starts</span>
                </div>
                <div className="font-mono text-mono-sm text-ink-black">
                  {formatDateTime(expo.startAt)}
                </div>
              </div>

              <div className="p-gutter-md rounded bg-ivory-surface border border-ivory-border">
                <div className="flex items-center gap-1.5 font-label text-label-sm uppercase text-ivory-muted mb-1">
                  <CalendarDays
                    className="w-3.5 h-3.5 text-dusty-teal-deep"
                    aria-hidden="true"
                  />
                  <span>Ends</span>
                </div>
                <div className="font-mono text-mono-sm text-ink-black">
                  {formatDateTime(expo.endAt)}
                </div>
              </div>
            </div>

            <div className="p-gutter-md rounded bg-ivory-surface border border-ivory-border flex items-start gap-3">
              <MapPin
                className="w-5 h-5 text-dusty-teal-deep mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="font-title text-title-md text-ink-black">
                  {expo.venueName}
                </div>
                <div className="font-body text-body-md text-ivory-muted">
                  {expo.venueAddress}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Capacity, Categories & Organizer */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <section className="bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-ivory-border pb-2.5">
              <Users
                className="w-4 h-4 text-dusty-teal-deep shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-title text-title-md text-ink-black">
                Capacity &amp; Entry
              </h3>
            </div>

            <div className="flex items-center justify-between text-body-sm">
              <span className="text-ivory-muted">Total Capacity</span>
              <span className="font-mono text-mono-sm text-ink-black tabular-nums">
                {expo.capacity !== null ? `${expo.capacity} Visitors` : "Unlimited"}
              </span>
            </div>

            {remainingSpots !== null && (
              <div className="flex items-center justify-between text-body-sm">
                <span className="text-ivory-muted">Remaining Spots</span>
                <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums">
                  {remainingSpots}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-body-sm">
              <span className="text-ivory-muted">Published</span>
              <span className="font-mono text-mono-sm text-ink-black">
                {formatDateShort(expo.createdAt)}
              </span>
            </div>
          </section>

          <section className="bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-ivory-border pb-2.5">
              <Tag
                className="w-4 h-4 text-dusty-teal-deep shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-title text-title-md text-ink-black">
                Categories
              </h3>
            </div>

            {expo.categories.length === 0 ? (
              <p className="font-body text-body-sm text-ivory-muted">
                General Exhibition
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {expo.categories.map((cat) => (
                  <span
                    key={cat.id}
                    className="px-2.5 py-1 rounded bg-ivory-elevated border border-ivory-border font-mono text-mono-sm text-ink-black"
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-ivory-border pb-2.5">
              <UserCheck
                className="w-4 h-4 text-dusty-teal-deep shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-title text-title-md text-ink-black">
                Organized By
              </h3>
            </div>

            <div className="flex items-center gap-3 p-3 rounded bg-ivory-elevated border border-ivory-border">
              <div className="w-9 h-9 rounded-full bg-ink-black text-dusty-teal flex items-center justify-center font-label text-label-lg shrink-0">
                {creatorInitial}
              </div>
              <div className="min-w-0">
                <div className="font-title text-body-md font-semibold text-ink-black truncate">
                  {creatorLabel}
                </div>
                {expo.createdBy?.username && (
                  <div className="font-mono text-mono-sm text-ivory-muted truncate">
                    @{expo.createdBy.username}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
