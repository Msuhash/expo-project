"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, FolderKanban, LogOut, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/auth-context";

function getFirstLetter(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "M";
}

export function WorkspaceHeader() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayLabel = user?.displayName || user?.username || "Member";
  const avatarLetter = getFirstLetter(displayLabel);

  const isExposActive = pathname.startsWith("/expos");
  const isProfileActive = pathname.startsWith("/profile");

  function handleLogout() {
    setMobileMenuOpen(false);
    logout();
    toast.success("Signed out successfully");
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-ink-black text-on-ink-black border-b border-ink-border">
      <div className="w-full px-gutter-md lg:px-gutter-lg h-16 flex items-center justify-between gap-4">
        {/* Left: Brand + Primary Workspace Links */}
        <div className="flex items-center gap-6 lg:gap-8 min-w-0">
          <Link
            href="/expos"
            className="flex items-center gap-2.5 shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty-teal"
          >
            <Image
              src="/landing_logo.png"
              alt="Expo Workspace logo"
              width={862}
              height={595}
              priority
              className="h-8 w-[46px] rounded border border-ink-border bg-[#f7f2e7] object-cover shrink-0"
            />
            <span className="font-title text-[15px] lg:text-title-md font-semibold text-on-ink-black tracking-tight whitespace-nowrap">
              Expo Workspace
            </span>
          </Link>

          <nav
            aria-label="Workspace navigation"
            className="hidden md:flex items-center gap-2"
          >
            <Link
              href="/expos"
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded font-label text-label-lg transition-colors duration-150 ease-out whitespace-nowrap ${
                isExposActive
                  ? "bg-ink-surface-elevated text-on-ink-black border border-ink-border"
                  : "text-ink-muted hover:text-on-ink-black hover:bg-ink-surface"
              }`}
            >
              <FolderKanban
                className={`w-4 h-4 ${isExposActive ? "text-dusty-teal" : ""}`}
                aria-hidden="true"
              />
              <span>My Expos</span>
            </Link>

            <Link
              href="/public/expos"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded font-label text-label-lg text-ink-muted hover:text-on-ink-black hover:bg-ink-surface transition-colors duration-150 ease-out whitespace-nowrap"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Explore Expos</span>
            </Link>
          </nav>
        </div>

        {/* Right: Profile Button (Avatar + Username) & Sign Out */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href="/profile"
            aria-label={`Open profile for ${displayLabel}`}
            className={`inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dusty-teal ${
              isProfileActive
                ? "bg-ink-surface-elevated border-dusty-teal text-on-ink-black"
                : "bg-ink-surface border-ink-border text-on-ink-black hover:border-dusty-teal/70"
            }`}
          >
            <span className="w-7 h-7 rounded-full bg-dusty-teal text-on-dusty-teal flex items-center justify-center font-label text-label-md shrink-0">
              {avatarLetter}
            </span>
            <span className="font-body text-body-sm text-on-ink-black max-w-[140px] truncate">
              {displayLabel}
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-ink-border text-ink-muted hover:text-on-ink-black hover:bg-ink-surface transition-colors duration-150 ease-out font-label text-label-md"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle workspace menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="workspace-mobile-menu"
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-ink-border bg-ink-surface text-on-ink-black hover:border-dusty-teal transition-colors duration-150"
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Menu className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="workspace-mobile-menu"
          className="md:hidden border-t border-ink-border bg-ink-surface px-gutter-md py-gutter-md"
        >
          <nav
            aria-label="Mobile workspace navigation"
            className="flex flex-col gap-2"
          >
            <Link
              href="/expos"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded font-label text-label-lg ${
                isExposActive
                  ? "bg-ink-surface-elevated text-on-ink-black border-l-2 border-dusty-teal"
                  : "text-ink-muted hover:text-on-ink-black"
              }`}
            >
              <FolderKanban className="w-4 h-4" aria-hidden="true" />
              <span>My Expos</span>
            </Link>

            <Link
              href="/public/expos"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded font-label text-label-lg text-ink-muted hover:text-on-ink-black"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Explore Expos</span>
            </Link>

            <div className="mt-2 pt-3 border-t border-ink-border flex items-center justify-between gap-3">
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={`Open profile for ${displayLabel}`}
                className={`inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border min-w-0 transition-colors duration-150 ${
                  isProfileActive
                    ? "bg-ink-surface-elevated border-dusty-teal"
                    : "bg-ink-black border-ink-border hover:border-dusty-teal/70"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-dusty-teal text-on-dusty-teal flex items-center justify-center font-label text-label-md shrink-0">
                  {avatarLetter}
                </span>
                <span className="font-body text-body-sm text-on-ink-black truncate">
                  {displayLabel}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-ink-border text-ink-muted hover:text-on-ink-black hover:bg-ink-black font-label text-label-md shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
