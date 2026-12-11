import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({
  icon,
  eyebrow,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="w-full rounded-lg border border-dashed border-ivory-border bg-ivory-surface px-gutter-lg py-12 sm:py-16 text-center flex flex-col items-center justify-center gap-4">
      {icon && (
        <div className="w-12 h-12 rounded-md bg-ink-black text-dusty-teal border border-ink-border flex items-center justify-center shrink-0">
          {icon}
        </div>
      )}

      <div className="flex flex-col gap-1.5 max-w-md">
        {eyebrow && (
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            {eyebrow}
          </span>
        )}
        <h2 className="font-headline text-headline-md sm:text-headline-lg-mobile text-ink-black text-balance">
          {title}
        </h2>
        <p className="font-body text-body-md text-ivory-muted text-pretty">
          {description}
        </p>
      </div>

      {action && (
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {action}
        </div>
      )}
    </div>
  );
}
