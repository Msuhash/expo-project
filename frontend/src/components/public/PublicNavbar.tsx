"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { useAuth } from "@/context/auth-context";

const PUBLIC_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Expos", href: "/public/expos" },
] as const;

export function PublicNavbar() {
  const pathname = usePathname();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isExploreActive = pathname.startsWith("/public/expos");

  return (
    <header className="sticky top-0 z-40 w-full bg-warm-ivory border-b border-ivory-border">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg h-20 flex items-center justify-between gap-4">
        {/* Left: Logo + Brand Title */}
        <Link
          href="/"
          className="flex items-center gap-2.5 lg:gap-3 group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black rounded"
        >
          <Image
            src="/landing_logo.png"
            alt="Expo Workspace logo"
            width={862}
            height={595}
            priority
            className="h-8 w-[46px] lg:h-9 lg:w-[52px] rounded border border-ivory-border bg-[#f7f2e7] object-cover shrink-0"
          />
          <span className="font-title text-[15px] lg:text-title-md font-semibold text-ink-black tracking-tight whitespace-nowrap">
            Expo Workspace
          </span>
        </Link>

        {/* Center: Public Navigation */}
        <nav
          aria-label="Public navigation"
          className="hidden md:flex items-center gap-6 lg:gap-gutter-xl"
        >
          <Link
            href="/"
            className={`font-label text-label-lg transition-colors duration-150 ease-out whitespace-nowrap ${
              pathname === "/"
                ? "text-dusty-teal-deep"
                : "text-ink-black hover:text-dusty-teal-deep"
            }`}
          >
            Home
          </Link>
          <Link
            href="/public/expos"
            className={`font-label text-label-lg transition-colors duration-150 ease-out whitespace-nowrap ${
              isExploreActive
                ? "text-dusty-teal-deep underline decoration-dusty-teal decoration-2 underline-offset-8"
                : "text-ink-black hover:text-dusty-teal-deep"
            }`}
          >
            Explore Expos
          </Link>
        </nav>

        {/* Right: Auth-Aware Actions */}
        <div className="hidden md:flex items-center gap-gutter-sm lg:gap-gutter-md shrink-0">
          {isLoading ? (
            <div
              aria-hidden="true"
              className="h-10 w-40 rounded bg-ivory-surface border border-ivory-border animate-pulse"
            />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-3">
              {/* {user && (
                <span className="hidden lg:inline font-body text-body-sm text-ivory-muted whitespace-nowrap">
                  {user.displayName || user.username}
                </span>
              )} */}
              <Link
                href="/expos"
                className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 lg:py-3 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black whitespace-nowrap"
              >
                <span>My Expos</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-gutter-md py-2.5 lg:py-3 rounded text-ink-black font-label text-label-lg transition-colors duration-150 ease-out hover:bg-ivory-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 lg:py-3 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black whitespace-nowrap"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="public-mobile-menu"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-ivory-border bg-ivory-surface text-ink-black transition-colors duration-150 ease-out hover:border-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black shrink-0"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div
          id="public-mobile-menu"
          className="md:hidden border-t border-ivory-border bg-warm-ivory px-gutter-md sm:px-gutter-lg py-gutter-lg"
        >
          <nav
            aria-label="Mobile public navigation"
            className="flex flex-col gap-gutter-md"
          >
            {PUBLIC_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`font-label text-label-lg py-1 transition-colors duration-150 ease-out ${
                    isActive
                      ? "text-dusty-teal-deep"
                      : "text-ink-black hover:text-dusty-teal-deep"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-gutter-md border-t border-ivory-border">
              {isLoading ? (
                <div
                  aria-hidden="true"
                  className="h-10 w-full rounded bg-ivory-surface border border-ivory-border animate-pulse"
                />
              ) : isAuthenticated ? (
                <Link
                  href="/expos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 px-gutter-md rounded bg-dusty-teal text-on-dusty-teal inline-flex items-center justify-center gap-2 font-label text-label-lg transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black whitespace-nowrap"
                >
                  <span>My Expos</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              ) : (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 py-2.5 px-gutter-md rounded border border-ink-black text-ink-black text-center font-label text-label-lg transition-colors duration-150 ease-out hover:bg-ivory-surface whitespace-nowrap"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 py-2.5 px-gutter-md rounded bg-dusty-teal text-on-dusty-teal text-center font-label text-label-lg transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black whitespace-nowrap"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
