import { Suspense, type ReactNode } from "react";
import { ExpoSidebar } from "@/components/layout/ExpoSidebar";

export default function ExpoWorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex-1 flex flex-col lg:flex-row min-h-0">
      <Suspense
        fallback={
          <aside
            aria-hidden="true"
            className="hidden lg:block lg:w-64 xl:w-72 shrink-0 bg-ink-surface border-r border-ink-border"
          />
        }
      >
        <ExpoSidebar />
      </Suspense>
      <main className="flex-1 min-w-0 p-gutter-md sm:p-gutter-lg lg:p-gutter-xl">
        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto h-64 rounded-md border border-ivory-border bg-ivory-surface animate-pulse" />
          }
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
