"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ExternalLink,
  MapPin,
  Pencil,
  Tag,
  UserCheck,
  Users,
} from "lucide-react";
import { ExpoSettingsForm } from "@/features/expos/ExpoSettingsForm";
import { formatDateShort, formatDateTime } from "@/lib/format";
import type { Expo } from "@/types/expo";

interface ExpoDetailsPanelProps {
  expo: Expo;
  onUpdated: (updated: Expo) => void;
}

export function ExpoDetailsPanel({ expo, onUpdated }: ExpoDetailsPanelProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);

  const isAdmin = expo.myRole === "Admin";
  const creatorLabel =
    expo.createdBy?.displayName || expo.createdBy?.username || "Workspace Admin";
  const creatorInitial = creatorLabel.trim().charAt(0).toUpperCase() || "A";

  if (isEditing && isAdmin) {
    return (
      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-ivory-border">
          <div>
            <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
              EDIT MODE
            </span>
            <h2 className="font-headline text-headline-md text-ink-black">
              Update Expo Details
            </h2>
          </div>
        </div>

        <ExpoSettingsForm
          expo={expo}
          onUpdated={(updated) => {
            onUpdated(updated);
            setIsEditing(false);
          }}
          onDeleted={() => router.push("/expos")}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Main Overview Banner */}
      <div className="bg-ink-black text-on-ink-black border border-ink-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-sm">
                {expo.status}
              </span>
              <span className="font-mono text-mono-sm text-ink-muted">
                /{expo.slug}
              </span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-on-ink-black">
              {expo.name}
            </h2>
            <p className="font-body text-body-md text-ink-muted text-pretty">
              {expo.description?.trim() ||
                "No description added yet. Admins can add event highlights and visitor details anytime."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {expo.status !== "Draft" && (
              <Link
                href={`/public/expos/${expo.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-ink-border bg-ink-surface text-on-ink-black hover:border-dusty-teal font-label text-label-md transition-colors duration-150"
              >
                <ExternalLink className="w-4 h-4 text-dusty-teal" aria-hidden="true" />
                <span>Public Page</span>
              </Link>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-dusty-teal text-on-dusty-teal hover:bg-dusty-teal-deep hover:text-on-ink-black font-label text-label-md transition-colors duration-150"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span>
                  {expo.status === "Draft"
                    ? "Edit / Delete Draft"
                    : "Update Expo"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        {/* Left: Schedule, Venue & Registration */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <section className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h3 className="font-title text-title-md text-ink-black border-b border-ivory-border pb-2.5">
              Schedule &amp; Venue
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="p-3 rounded bg-ivory-surface border border-ivory-border">
                <div className="flex items-center gap-1.5 font-label text-label-sm uppercase text-ivory-muted mb-1">
                  <CalendarDays className="w-3.5 h-3.5 text-dusty-teal-deep" aria-hidden="true" />
                  <span>Starts</span>
                </div>
                <div className="font-mono text-mono-sm text-ink-black">
                  {formatDateTime(expo.startAt)}
                </div>
              </div>

              <div className="p-3 rounded bg-ivory-surface border border-ivory-border">
                <div className="flex items-center gap-1.5 font-label text-label-sm uppercase text-ivory-muted mb-1">
                  <CalendarDays className="w-3.5 h-3.5 text-dusty-teal-deep" aria-hidden="true" />
                  <span>Ends</span>
                </div>
                <div className="font-mono text-mono-sm text-ink-black">
                  {formatDateTime(expo.endAt)}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded bg-ivory-surface border border-ivory-border flex items-start gap-3">
              <MapPin
                className="w-4 h-4 text-dusty-teal-deep mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <div className="font-title text-body-md font-semibold text-ink-black">
                  {expo.venueName}
                </div>
                <div className="font-body text-body-sm text-ivory-muted">
                  {expo.venueAddress}
                </div>
              </div>
            </div>
          </section>

          <section className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <h3 className="font-title text-title-md text-ink-black border-b border-ivory-border pb-2.5">
              Capacity &amp; Visitor Registration
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <div className="p-3 rounded bg-ivory-surface border border-ivory-border">
                <span className="font-label text-label-sm uppercase text-ivory-muted block mb-1">
                  Registration
                </span>
                <span className="font-title text-body-md font-semibold text-ink-black">
                  {expo.registrationEnabled ? "Enabled" : "Disabled"}
                </span>
              </div>

              <div className="p-3 rounded bg-ivory-surface border border-ivory-border">
                <span className="font-label text-label-sm uppercase text-ivory-muted block mb-1">
                  Capacity
                </span>
                <span className="font-mono text-mono-sm text-ink-black tabular-nums flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-dusty-teal-deep" aria-hidden="true" />
                  {expo.capacity !== null ? `${expo.capacity} Visitors` : "Unlimited"}
                </span>
              </div>

              <div className="p-3 rounded bg-ivory-surface border border-ivory-border">
                <span className="font-label text-label-sm uppercase text-ivory-muted block mb-1">
                  Deadline
                </span>
                <span className="font-mono text-mono-sm text-ink-black">
                  {expo.registrationDeadline
                    ? formatDateShort(expo.registrationDeadline)
                    : "Until event ends"}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Categories + Creator Details */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
          {/* Categories */}
          <section className="bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-ivory-border pb-2.5">
              <Tag
                className="w-4 h-4 text-dusty-teal-deep shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-title text-title-md text-ink-black">
                Expo Categories
              </h3>
            </div>

            {expo.categories.length === 0 ? (
              <p className="font-body text-body-sm text-ivory-muted">
                No categories assigned to this expo yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {expo.categories.map((category) => (
                  <span
                    key={category.id}
                    className="px-3 py-1 rounded bg-ivory-elevated border border-ivory-border font-mono text-mono-sm text-ink-black"
                  >
                    {category.name}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Creator Details */}
          <section className="bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b border-ivory-border pb-2.5">
              <UserCheck
                className="w-4 h-4 text-dusty-teal-deep shrink-0"
                aria-hidden="true"
              />
              <h3 className="font-title text-title-md text-ink-black">
                Expo Creator
              </h3>
            </div>

            <div className="flex items-center gap-3 p-3 rounded bg-ivory-elevated border border-ivory-border">
              <div className="w-10 h-10 rounded-full bg-ink-black text-dusty-teal flex items-center justify-center font-label text-title-md shrink-0">
                {creatorInitial}
              </div>
              <div className="min-w-0">
                <div className="font-title text-title-md text-ink-black truncate">
                  {creatorLabel}
                </div>
                {expo.createdBy?.username && (
                  <div className="font-mono text-mono-sm text-ivory-muted truncate">
                    @{expo.createdBy.username}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-body-sm text-ivory-muted pt-1">
              <span>Created</span>
              <span className="font-mono text-mono-sm">
                {formatDateShort(expo.createdAt)}
              </span>
            </div>
            <div className="flex items-center justify-between text-body-sm text-ivory-muted">
              <span>Last Updated</span>
              <span className="font-mono text-mono-sm">
                {formatDateShort(expo.updatedAt)}
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
