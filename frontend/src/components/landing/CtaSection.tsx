import Link from "next/link";

export function CtaSection() {
  return (
    <section
      id="get-started"
      className="bg-ink-black text-on-ink-black py-20 md:py-32 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg text-center flex flex-col items-center gap-gutter-lg">
        <span className="font-label text-label-sm uppercase text-dusty-teal">
          READY FOR YOUR NEXT EXHIBITION
        </span>
        <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-ink-black text-balance">
          Make your next exhibition your most organized one.
        </h2>
        <p className="font-body text-body-lg text-ink-muted max-w-xl text-pretty">
          Bring your people, plans and exhibition activities together in one
          workspace.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-gutter-lg pt-2">
          <Link
            href="/signup"
            className="inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-ivory"
          >
            Get Started
          </Link>
          <a
            href="#solutions"
            className="font-label text-label-lg text-on-ink-black underline decoration-dusty-teal underline-offset-4 hover:text-dusty-teal transition-colors duration-150 ease-out"
          >
            Explore the Platform
          </a>
        </div>
      </div>
    </section>
  );
}
