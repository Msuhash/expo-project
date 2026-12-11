"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Compass,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/auth-context";
import { deleteExpo, getMyExpos } from "@/features/expos/api";
import { CreateExpoModal } from "@/features/expos/CreateExpoModal";
import { ExpoCard } from "@/features/expos/ExpoCard";
import { ApiError } from "@/lib/api-client";
import type { Expo, ExpoRole, ExpoStatus } from "@/types/expo";

const STATUS_FILTERS: ReadonlyArray<"All" | ExpoStatus> = [
  "All",
  "Draft",
  "Published",
  "Ongoing",
  "Completed",
  "Cancelled",
];

const ROLE_FILTERS: ReadonlyArray<"All" | ExpoRole> = [
  "All",
  "Admin",
  "Manager",
  "Member",
];

export default function ExposPage() {
  const { isAuthenticated } = useAuth();

  const [expos, setExpos] = useState<Expo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | ExpoStatus>("All");
  const [roleFilter, setRoleFilter] = useState<"All" | ExpoRole>("All");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [expoToDelete, setExpoToDelete] = useState<Expo | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadExpos = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await getMyExpos();
      setExpos(data);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.messages[0] ?? "Failed to load your expos.");
      } else {
        setErrorMessage("Unable to reach the server. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;

    async function fetchInitial() {
      try {
        const data = await getMyExpos();
        if (isMounted) {
          setExpos(data);
          setErrorMessage(null);
        }
      } catch (error) {
        if (isMounted) {
          if (error instanceof ApiError) {
            setErrorMessage(error.messages[0] ?? "Failed to load your expos.");
          } else {
            setErrorMessage("Unable to reach the server. Please try again.");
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
  }, [isAuthenticated]);

  const stats = useMemo(() => {
    const activeLive = expos.filter(
      (expo) => expo.status === "Published" || expo.status === "Ongoing",
    ).length;
    const drafts = expos.filter((expo) => expo.status === "Draft").length;
    const adminOwned = expos.filter((expo) => expo.myRole === "Admin").length;

    return {
      total: expos.length,
      activeLive,
      drafts,
      adminOwned,
    };
  }, [expos]);

  const filteredExpos = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return expos.filter((expo) => {
      if (statusFilter !== "All" && expo.status !== statusFilter) {
        return false;
      }

      if (roleFilter !== "All" && expo.myRole !== roleFilter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        expo.name.toLowerCase().includes(normalizedQuery) ||
        expo.slug.toLowerCase().includes(normalizedQuery) ||
        expo.venueName.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [expos, searchQuery, statusFilter, roleFilter]);

  function handleExpoCreated(created: Expo) {
    setExpos((prev) => [created, ...prev]);
  }

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("All");
    setRoleFilter("All");
  }

  return (
    <main className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-8 sm:py-12 flex flex-col gap-8">
      {/* Page Hero Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-ivory-border">
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            WORKSPACE HUB
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-ink-black">
            My Expos
          </h1>
          <p className="font-body text-body-md text-ivory-muted text-pretty">
            Access every indoor exhibition you organize or collaborate on, track
            live status, and open each operational workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/public/expos"
            className="inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded border border-ink-black text-ink-black font-label text-label-lg hover:bg-ink-black hover:text-on-ink-black transition-colors duration-150 ease-out"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Explore Public</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg hover:bg-dusty-teal-deep hover:text-on-ink-black transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Expo</span>
          </button>
        </div>
      </section>

      {/* Summary Stats Strip */}
      <section
        aria-label="Expo summary statistics"
        className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"
      >
        <div className="p-gutter-md rounded-md bg-ink-black text-on-ink-black border border-ink-border flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-ink-muted">
            Total Workspaces
          </span>
          <span className="font-body text-headline-md text-on-ink-black tabular-nums">
            {isLoading ? "—" : stats.total}
          </span>
        </div>

        <div className="p-gutter-md rounded-md bg-ivory-surface border border-ivory-border flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            Published &amp; Live
          </span>
          <span className="font-body text-headline-md text-ink-black tabular-nums">
            {isLoading ? "—" : stats.activeLive}
          </span>
        </div>

        <div className="p-gutter-md rounded-md bg-ivory-surface border border-ivory-border flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-ivory-muted">
            Drafts
          </span>
          <span className="font-body text-headline-md text-ink-black tabular-nums">
            {isLoading ? "—" : stats.drafts}
          </span>
        </div>

        <div className="p-gutter-md rounded-md bg-ivory-elevated border border-ivory-border flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-ivory-muted">
            Admin Owned
          </span>
          <span className="font-body text-headline-md text-ink-black tabular-nums">
            {isLoading ? "—" : stats.adminOwned}
          </span>
        </div>
      </section>

      {/* Search & Filter Controls */}
      {!isLoading && !errorMessage && expos.length > 0 && (
        <section
          aria-label="Filter expos"
          className="bg-ivory-surface border border-ivory-border rounded-md p-gutter-md flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-ivory-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by expo name, venue, or slug..."
              aria-label="Search expos"
              className="w-full rounded border border-ivory-border bg-ivory-elevated pl-10 pr-3.5 py-2 font-body text-body-sm text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
            />
          </div>

          {/* Status & Role Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 rounded font-label text-label-md transition-colors duration-150 ${
                      active
                        ? "bg-ink-black text-on-ink-black"
                        : "bg-ivory-elevated text-ivory-muted border border-ivory-border hover:text-ink-black hover:border-ink-black"
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as "All" | ExpoRole)
              }
              aria-label="Filter by role"
              className="rounded border border-ivory-border bg-ivory-elevated px-3 py-1.5 font-label text-label-md text-ink-black focus:outline-none focus:border-ink-black"
            >
              {ROLE_FILTERS.map((role) => (
                <option key={role} value={role}>
                  {role === "All" ? "All Roles" : `Role: ${role}`}
                </option>
              ))}
            </select>
          </div>
        </section>
      )}

      {/* Content Area: Loading / Error / Empty / Cards Grid */}
      {isLoading ? (
        <section
          aria-label="Loading expos"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg"
        >
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-80 rounded-md border border-ivory-border bg-ivory-surface animate-pulse overflow-hidden flex flex-col"
            >
              <div className="h-12 bg-ink-surface" />
              <div className="p-gutter-lg flex-1 flex flex-col gap-3">
                <div className="h-6 w-3/4 rounded bg-ivory-border/50" />
                <div className="h-4 w-full rounded bg-ivory-border/40" />
                <div className="h-4 w-2/3 rounded bg-ivory-border/40" />
                <div className="mt-auto h-8 w-full rounded bg-ivory-border/40" />
              </div>
            </div>
          ))}
        </section>
      ) : errorMessage ? (
        <EmptyState
          icon={<RefreshCw className="w-5 h-5" aria-hidden="true" />}
          eyebrow="CONNECTION ISSUE"
          title="Could not load your expos"
          description={errorMessage}
          action={
            <button
              type="button"
              onClick={() => void loadExpos()}
              className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-ink-black text-on-ink-black font-label text-label-lg hover:bg-ink-surface-elevated transition-colors duration-150"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Try Again</span>
            </button>
          }
        />
      ) : expos.length === 0 ? (
        <EmptyState
          icon={<Building2 className="w-5 h-5" aria-hidden="true" />}
          eyebrow="NO EXPOS FOUND"
          title="No expo workspaces yet"
          description="Create your first indoor exhibition workspace to coordinate your team, manage tasks, assign exhibitor booths, schedule stages, and open visitor registrations."
          action={
            <>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg hover:bg-dusty-teal-deep hover:text-on-ink-black transition-colors duration-150"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Create Your First Expo</span>
              </button>
              <Link
                href="/public/expos"
                className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded border border-ink-black text-ink-black font-label text-label-lg hover:bg-ink-black hover:text-on-ink-black transition-colors duration-150"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Explore Public Expos</span>
              </Link>
            </>
          }
        />
      ) : filteredExpos.length === 0 ? (
        <EmptyState
          icon={<SearchX className="w-5 h-5" aria-hidden="true" />}
          eyebrow="NO MATCHES"
          title="No expos match your filters"
          description="Try clearing your search query or switching the status and role filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-ink-black text-on-ink-black font-label text-label-lg hover:bg-ink-surface-elevated transition-colors duration-150"
            >
              <span>Reset Filters</span>
            </button>
          }
        />
      ) : (
        <section
          aria-label="Your expo workspaces"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg"
        >
          {filteredExpos.map((expo) => (
            <ExpoCard
              key={expo.id}
              expo={expo}
              onDelete={(selected) => setExpoToDelete(selected)}
            />
          ))}
        </section>
      )}

      {/* Create Expo Modal */}
      <CreateExpoModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={handleExpoCreated}
      />

      {/* Delete Draft Expo Confirmation Modal */}
      <Modal
        isOpen={expoToDelete !== null}
        onClose={() => {
          if (!isDeleting) setExpoToDelete(null);
        }}
        eyebrow="DRAFT CLEANUP"
        title="Delete draft expo?"
        maxWidthClass="max-w-md"
      >
        {expoToDelete && (
          <div className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-ivory-muted">
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-ink-black">
                {expoToDelete.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="p-3 rounded bg-ivory-surface border border-ivory-border font-mono text-mono-sm text-ivory-muted">
              /{expoToDelete.slug} • Status: {expoToDelete.status}
            </div>

            <div className="pt-gutter-md border-t border-ivory-border flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setExpoToDelete(null)}
                className="px-gutter-md py-2 rounded border border-ink-black text-ink-black font-label text-label-lg hover:bg-ivory-surface transition-colors duration-150 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  const target = expoToDelete;
                  setIsDeleting(true);
                  try {
                    await deleteExpo(target.id);
                    setExpos((prev) =>
                      prev.filter((item) => item.id !== target.id),
                    );
                    toast.success(`Deleted "${target.name}"`);
                    setExpoToDelete(null);
                  } catch (error) {
                    const message =
                      error instanceof ApiError
                        ? (error.messages[0] ?? "Failed to delete expo.")
                        : "Unexpected error while deleting expo.";
                    toast.error(message);
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="inline-flex items-center gap-2 px-gutter-lg py-2 rounded bg-red-700 text-white font-label text-label-lg hover:bg-red-800 transition-colors duration-150 disabled:opacity-60"
              >
                {isDeleting ? (
                  <Loader2
                    className="w-4 h-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isDeleting ? "Deleting..." : "Delete Draft"}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </main>
  );
}
