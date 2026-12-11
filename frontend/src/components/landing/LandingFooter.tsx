import Image from "next/image";
import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="bg-warm-ivory border-t border-ivory-border py-12 md:py-14">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-xl">
        <div className="flex flex-col gap-3 max-w-sm">
          <Link
            href="/"
            className="flex items-center gap-3 w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black rounded"
          >
            <Image
              src="/landing_logo.png"
              alt="Expo Workspace logo"
              width={862}
              height={595}
              className="h-8 w-[46px] rounded border border-ivory-border bg-[#f7f2e7] object-cover shrink-0"
            />
            <span className="font-title text-title-md text-ink-black">
              Expo Workspace
            </span>
          </Link>
          <p className="font-body text-body-sm text-ivory-muted">
            Every Expo. Every Task. Every Team Member. One Workspace.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-gutter-xl gap-y-gutter-md"
        >
          <a
            href="#features"
            className="font-label text-label-lg text-ink-black hover:text-dusty-teal-deep transition-colors duration-150 ease-out"
          >
            Features
          </a>
          <a
            href="#about"
            className="font-label text-label-lg text-ink-black hover:text-dusty-teal-deep transition-colors duration-150 ease-out"
          >
            About
          </a>
          <Link
            href="/public/expos"
            className="font-label text-label-lg text-ink-black hover:text-dusty-teal-deep transition-colors duration-150 ease-out"
          >
            Explore Expos
          </Link>
          <Link
            href="/login"
            className="font-label text-label-lg text-ink-black hover:text-dusty-teal-deep transition-colors duration-150 ease-out"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="font-label text-label-lg text-dusty-teal-deep hover:text-ink-black transition-colors duration-150 ease-out"
          >
            Get Started
          </Link>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg mt-10 pt-6 border-t border-ivory-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <p className="font-body text-body-sm text-ivory-muted">
          © 2026 Expo Workspace. All rights reserved.
        </p>
        <span className="font-mono text-mono-sm text-ivory-muted">
          Indoor Exhibition Management Platform
        </span>
      </div>
    </footer>
  );
}
