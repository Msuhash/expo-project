"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Solutions", href: "#solutions" },
  { label: "About", href: "#about" },
] as const;

export function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-warm-ivory border-b border-ivory-border">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg h-20 flex items-center justify-between gap-3 lg:gap-gutter-lg">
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

        {/* Center: Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 lg:gap-gutter-xl"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-label text-[13px] lg:text-label-lg font-semibold text-ink-black hover:text-dusty-teal-deep transition-colors duration-150 ease-out whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-2 lg:gap-gutter-md shrink-0">
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-3 lg:px-gutter-md py-2 lg:py-3 rounded text-ink-black font-label text-[13px] lg:text-label-lg font-semibold transition-colors duration-150 ease-out hover:bg-ivory-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black whitespace-nowrap"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="inline-flex items-center justify-center px-4 lg:px-gutter-lg py-2 lg:py-3 rounded bg-dusty-teal text-on-dusty-teal font-label text-[13px] lg:text-label-lg font-semibold transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black whitespace-nowrap"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="landing-mobile-menu"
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
          id="landing-mobile-menu"
          className="md:hidden border-t border-ivory-border bg-warm-ivory px-gutter-md sm:px-gutter-lg py-gutter-lg"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-gutter-md"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg text-ink-black hover:text-dusty-teal-deep py-1 transition-colors duration-150 ease-out"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-gutter-md border-t border-ivory-border flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md">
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
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
