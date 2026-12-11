"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Compass, RefreshCw, Search, SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { getExploreExpos, getExpoCategories } from "@/features/expos/api";
import { PublicExpoCard } from "@/features/expos/PublicExpoCard";
import { ApiError } from "@/lib/api-client";
import type { Expo, ExpoCategory } from "@/types/expo";

type PublicStatusFilter = "Active" | "Published" | "Ongoing" | "Completed";

const STATUS_TABS: ReadonlyArray<{
  value: PublicStatusFilter;
  label: string;
}> = [
  { value: "Active", label: "Published & Ongoing" },
  { value: "Published", label: "Published" },
  { value: "Ongoing", label: "Ongoing" },
  { value: "Completed", label: "Completed" },
];

export default function PublicExposPage() {
  const [expos, setExpos] = useState<Expo[]>([]);
  const [categories, setCategories] = useState<ExpoCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<PublicStatusFilter>("Active");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("All");

  const loadDirectory = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [exposData, categoriesData] = await Promise.all([
        getExploreExpos(),
        getExpoCategories().catch(() => [] as ExpoCategory[]),
      ]);
      setExpos(exposData);
      setCategories(categoriesData);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.messages[0] ?? "Could not load public expos.");
      } else {
        setErrorMessage("Unable to reach the server. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchInitial() {
      try {
        const [exposData, categoriesData] = await Promise.all([
          getExploreExpos(),
          getExpoCategories().catch(() => [] as ExpoCategory[]),
        ]);
        if (isMounted) {
          setExpos(exposData);
          setCategories(categoriesData);
          setErrorMessage(null);
        }
      } catch (error) {
        if (isMounted) {
          if (error instanceof ApiError) {
            setErrorMessage(
              error.messages[0] ?? "Could not load public expos.",
            );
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
  }, []);

  const filteredExpos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return expos.filter((expo) => {
      if (statusFilter === "Active") {
        if (expo.status !== "Published" && expo.status !== "Ongoing") {
          return false;
        }
      } else if (expo.status !== statusFilter) {
        return false;
      }

      if (
        selectedCategoryId !== "All" &&
        !expo.categories.some((cat) => cat.id === selectedCategoryId)
      ) {
        return false;
      }

      if (!query) return true;

      return (
        expo.name.toLowerCase().includes(query) ||
        expo.venueName.toLowerCase().includes(query) ||
        expo.venueAddress.toLowerCase().includes(query) ||
        (expo.description?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [expos, searchQuery, statusFilter, selectedCategoryId]);

  const activeCount = useMemo(
    () =>
      expos.filter(
        (expo) => expo.status === "Published" || expo.status === "Ongoing",
      ).length,
    [expos],
  );

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("Active");
    setSelectedCategoryId("All");
  }

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-10 sm:py-14 flex flex-col gap-8">
      {/* Editorial Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-ivory-border">
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            PUBLIC EXHIBITION DIRECTORY
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-display-md text-ink-black text-balance">
            Explore Published &amp; Ongoing Expos
          </h1>
          <p className="font-body text-body-lg text-ivory-muted text-pretty">
            Discover upcoming and live indoor exhibitions, review venue
            schedules, and register directly for events open to visitors.
          </p>
        </div>

        <div className="px-gutter-md py-3 rounded-md bg-ink-black text-on-ink-black border border-ink-border flex items-center gap-3 self-start lg:self-auto shrink-0">
          <span
            className="w-2.5 h-2.5 rounded-full bg-dusty-teal shrink-0"
            aria-hidden="true"
          />
          <div>
            <div className="font-label text-label-sm uppercase text-ink-muted">
              Open Directory
            </div>
            <div className="font-mono text-mono-sm text-on-ink-black tabular-nums">
              {isLoading ? "Loading..." : `${activeCount} Active Expos`}
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      {!isLoading && !errorMessage && expos.length > 0 && (
        <section
          aria-label="Filter public expos"
          className="bg-ivory-surface border border-ivory-border rounded-md p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-ivory-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by expo name, venue, or topic..."
                aria-label="Search public expos"
                className="w-full rounded border border-ivory-border bg-ivory-elevated pl-10 pr-3.5 py-2 font-body text-body-sm text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
              />
            </div>

            {/* Status Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setStatusFilter(tab.value)}
                    className={`px-3 py-1.5 rounded font-label text-label-md transition-colors duration-150 ${
                      active
                        ? "bg-ink-black text-on-ink-black"
                        : "bg-ivory-elevated text-ivory-muted border border-ivory-border hover:text-ink-black hover:border-ink-black"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filter Chips */}
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-ivory-border/70">
              <span className="font-label text-label-sm uppercase text-ivory-muted mr-1">
                Category:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCategoryId("All")}
                className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors duration-150 ${
                  selectedCategoryId === "All"
                    ? "bg-dusty-teal text-on-dusty-teal font-semibold"
                    : "bg-ivory-elevated text-ivory-muted border border-ivory-border hover:border-ink-black hover:text-ink-black"
                }`}
              >
                All
              </button>
              {categories.map((cat) => {
                const selected = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] transition-colors duration-150 ${
                      selected
                        ? "bg-dusty-teal text-on-dusty-teal font-semibold"
                        : "bg-ivory-elevated text-ivory-muted border border-ivory-border hover:border-ink-black hover:text-ink-black"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Results Area */}
      {isLoading ? (
        <section
          aria-label="Loading public expos"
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
          title="Could not load public expos"
          description={errorMessage}
          action={
            <button
              type="button"
              onClick={() => void loadDirectory()}
              className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-ink-black text-on-ink-black font-label text-label-lg hover:bg-ink-surface-elevated transition-colors duration-150"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          }
        />
      ) : expos.length === 0 ? (
        <EmptyState
          icon={<Compass className="w-5 h-5" aria-hidden="true" />}
          eyebrow="DIRECTORY EMPTY"
          title="No public expos available right now"
          description="Published and ongoing indoor exhibitions will appear here as soon as organizers publish their events."
        />
      ) : filteredExpos.length === 0 ? (
        <EmptyState
          icon={<SearchX className="w-5 h-5" aria-hidden="true" />}
          eyebrow="NO MATCHES"
          title="No expos match your filters"
          description="Try clearing your search terms, picking another status tab, or viewing all categories."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-ink-black text-on-ink-black font-label text-label-lg hover:bg-ink-surface-elevated transition-colors duration-150"
            >
              <span>Show Published &amp; Ongoing</span>
            </button>
          }
        />
      ) : (
        <section
          aria-label="Public expos list"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg"
        >
          {filteredExpos.map((expo) => (
            <PublicExpoCard key={expo.id} expo={expo} />
          ))}
        </section>
      )}
    </div>
  );
}
