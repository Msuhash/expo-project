import { Suspense, type ReactNode } from "react";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { WorkspaceHeader } from "@/components/layout/WorkspaceHeader";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-warm-ivory text-on-warm-ivory font-body antialiased selection:bg-dusty-teal selection:text-on-dusty-teal">
        <Suspense
          fallback={
            <header
              aria-hidden="true"
              className="h-16 w-full bg-ink-black border-b border-ink-border"
            />
          }
        >
          <WorkspaceHeader />
        </Suspense>
        <div className="flex-1 flex flex-col">{children}</div>
      </div>
    </ProtectedRoute>
  );
}
