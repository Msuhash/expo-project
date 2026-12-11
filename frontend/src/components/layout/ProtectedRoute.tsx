"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/context/auth-context";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (!isLoading && !isAuthenticated) {
    return null;
  }

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-warm-ivory text-ink-black font-body">
          <Loader2
            className="w-6 h-6 animate-spin text-dusty-teal-deep"
            aria-hidden="true"
          />
          <p className="font-body text-body-sm text-ivory-muted">
            Verifying workspace session...
          </p>
        </div>
      )}
      <div
        aria-hidden={isLoading}
        className={isLoading ? "invisible h-screen overflow-hidden" : "contents"}
      >
        {children}
      </div>
    </>
  );
}
