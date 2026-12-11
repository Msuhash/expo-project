"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Info, LayoutDashboard, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/auth-context";
import { getExpoDashboard } from "@/features/dashboard/api";
import { RecentUpdates } from "@/features/dashboard/RecentUpdates";
import { StatCards } from "@/features/dashboard/StatCards";
import { UpcomingSessions } from "@/features/dashboard/UpcomingSessions";
import { getExpoByIdOrSlug } from "@/features/expos/api";
import { ExpoDetailsPanel } from "@/features/expos/ExpoDetailsPanel";
import { ApiError } from "@/lib/api-client";
import type { DashboardResponse } from "@/types/dashboard";
import type { Expo } from "@/types/expo";

type OverviewTab = "dashboard" | "details";

export default function ExpoDashboardPage() {
  const params = useParams<{ expoId: string }>();
  const expoId = params?.expoId;
  const { isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<OverviewTab>("dashboard");
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [expo, setExpo] = useState<Expo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadOverviewData = useCallback(async () => {
    if (!expoId) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const [dashboardData, expoData] = await Promise.all([
        getExpoDashboard(expoId),
        getExpoByIdOrSlug(expoId),
      ]);
      setDashboard(dashboardData);
      setExpo(expoData);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.messages[0] ?? "Failed to load expo overview.");
      } else {
        setErrorMessage("Unable to load expo workspace overview.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [expoId]);

  useEffect(() => {
    if (!isAuthenticated || !expoId) return;

    let isMounted = true;

    async function fetchOverview() {
      try {
        const [dashboardData, expoData] = await Promise.all([
          getExpoDashboard(expoId),
          getExpoByIdOrSlug(expoId),
        ]);
        if (isMounted) {
          setDashboard(dashboardData);
          setExpo(expoData);
          setErrorMessage(null);
        }
      } catch (error) {
        if (isMounted) {
          if (error instanceof ApiError) {
            setErrorMessage(
              error.messages[0] ?? "Failed to load expo overview.",
            );
          } else {
            setErrorMessage("Unable to load expo workspace overview.");
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchOverview();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, expoId]);

  function handleExpoUpdated(updated: Expo) {
    setExpo(updated);
    void loadOverviewData();
  }

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
      {/* Header + Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-gutter-md border-b border-ivory-border">
        <div>
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            EXPO OVERVIEW
          </span>
          <h1 className="font-headline text-display-md-mobile sm:text-headline-lg text-ink-black">
            {expo?.name ?? "Workspace Overview"}
          </h1>
        </div>

        {/* Overview Tabs */}
        <div
          role="tablist"
          aria-label="Expo overview sections"
          className="inline-flex p-1 rounded-md bg-ivory-surface border border-ivory-border self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "dashboard"}
            onClick={() => setActiveTab("dashboard")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded font-label text-label-md transition-colors duration-150 ${
              activeTab === "dashboard"
                ? "bg-ink-black text-on-ink-black"
                : "text-ivory-muted hover:text-ink-black"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "details"}
            onClick={() => setActiveTab("details")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded font-label text-label-md transition-colors duration-150 ${
              activeTab === "details"
                ? "bg-ink-black text-on-ink-black"
                : "text-ivory-muted hover:text-ink-black"
            }`}
          >
            <Info className="w-4 h-4" aria-hidden="true" />
            <span>Expo Details</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 rounded-md border border-ivory-border bg-ivory-surface animate-pulse"
              />
            ))}
          </div>
          <div className="h-64 rounded-md border border-ivory-border bg-ivory-surface animate-pulse" />
        </div>
      ) : errorMessage || !dashboard || !expo ? (
        <EmptyState
          icon={<RefreshCw className="w-5 h-5" aria-hidden="true" />}
          eyebrow="UNABLE TO LOAD"
          title="Could not load expo overview"
          description={
            errorMessage ?? "The requested expo workspace could not be loaded."
          }
          action={
            <button
              type="button"
              onClick={() => void loadOverviewData()}
              className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-ink-black text-on-ink-black font-label text-label-lg hover:bg-ink-surface-elevated transition-colors duration-150"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          }
        />
      ) : activeTab === "dashboard" ? (
        <div className="flex flex-col gap-gutter-lg">
          <StatCards expoId={expo.id} dashboard={dashboard} />
          <UpcomingSessions expoId={expo.id} agenda={dashboard.agenda} />
          <RecentUpdates expoId={expo.id} updates={dashboard.recentUpdates} />
        </div>
      ) : (
        <ExpoDetailsPanel expo={expo} onUpdated={handleExpoUpdated} />
      )}
    </div>
  );
}
