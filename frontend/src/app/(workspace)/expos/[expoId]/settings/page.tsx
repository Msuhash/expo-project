"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/context/auth-context";
import { getExpoByIdOrSlug } from "@/features/expos/api";
import { ExpoSettingsForm } from "@/features/expos/ExpoSettingsForm";
import { ApiError } from "@/lib/api-client";
import type { Expo } from "@/types/expo";

export default function ExpoSettingsPage() {
  const params = useParams<{ expoId: string }>();
  const router = useRouter();
  const expoId = params?.expoId;
  const { isAuthenticated } = useAuth();

  const [expo, setExpo] = useState<Expo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadExpo = useCallback(async () => {
    if (!expoId) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await getExpoByIdOrSlug(expoId);
      setExpo(data);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.messages[0] ?? "Failed to load expo settings.");
      } else {
        setErrorMessage("Unable to load expo settings.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [expoId]);

  useEffect(() => {
    if (!isAuthenticated || !expoId) return;

    let isMounted = true;

    async function fetchExpo() {
      try {
        const data = await getExpoByIdOrSlug(expoId);
        if (isMounted) {
          setExpo(data);
          setErrorMessage(null);
        }
      } catch (error) {
        if (isMounted) {
          if (error instanceof ApiError) {
            setErrorMessage(
              error.messages[0] ?? "Failed to load expo settings.",
            );
          } else {
            setErrorMessage("Unable to load expo settings.");
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchExpo();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, expoId]);

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-gutter-lg">
      <div className="pb-gutter-md border-b border-ivory-border">
        <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
          WORKSPACE CONFIGURATION
        </span>
        <h1 className="font-headline text-display-md-mobile sm:text-headline-lg text-ink-black">
          Expo Settings
        </h1>
        <p className="font-body text-body-md text-ivory-muted">
          Manage event metadata, schedule dates, publication status, visitor
          registration, and draft cleanup.
        </p>
      </div>

      {isLoading ? (
        <div className="h-96 rounded-md border border-ivory-border bg-ivory-surface animate-pulse" />
      ) : errorMessage || !expo ? (
        <EmptyState
          icon={<RefreshCw className="w-5 h-5" aria-hidden="true" />}
          eyebrow="UNABLE TO LOAD"
          title="Could not load expo settings"
          description={errorMessage ?? "This expo workspace could not be found."}
          action={
            <button
              type="button"
              onClick={() => void loadExpo()}
              className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-ink-black text-on-ink-black font-label text-label-lg"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          }
        />
      ) : (
        <ExpoSettingsForm
          expo={expo}
          onUpdated={(updated) => setExpo(updated)}
          onDeleted={() => router.push("/expos")}
        />
      )}
    </div>
  );
}
