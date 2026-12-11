import { Suspense, type ReactNode } from "react";
import { PublicFooter } from "@/components/public/PublicFooter";
import { PublicNavbar } from "@/components/public/PublicNavbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-on-warm-ivory font-body antialiased selection:bg-dusty-teal selection:text-on-dusty-teal">
      <Suspense
        fallback={
          <header
            aria-hidden="true"
            className="h-20 w-full bg-warm-ivory border-b border-ivory-border"
          />
        }
      >
        <PublicNavbar />
      </Suspense>
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-12">
              <div className="h-64 rounded-md border border-ivory-border bg-ivory-surface animate-pulse" />
            </div>
          }
        >
          {children}
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
