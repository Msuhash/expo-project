"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  eyebrow,
  children,
  maxWidthClass = "max-w-lg",
}: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ui-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-ink-black/70"
    >
      <div className="fixed inset-0" aria-hidden="true" onClick={onClose} />

      <div
        className={`relative z-10 w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto bg-warm-ivory border border-ivory-border rounded-lg shadow-2xl`}
      >
        <div className="sticky top-0 z-10 bg-ink-black text-on-ink-black px-gutter-lg py-4 border-b border-ink-border flex items-center justify-between gap-4">
          <div className="min-w-0">
            {eyebrow && (
              <span className="font-label text-label-sm uppercase text-dusty-teal block">
                {eyebrow}
              </span>
            )}
            <h2
              id="ui-modal-title"
              className="font-headline text-title-lg sm:text-headline-md text-on-ink-black truncate"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-ink-border bg-ink-surface text-ink-muted hover:text-on-ink-black hover:border-dusty-teal transition-colors duration-150 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-gutter-lg">{children}</div>
      </div>
    </div>
  );
}
