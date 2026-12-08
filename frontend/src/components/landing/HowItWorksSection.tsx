const WORKFLOW_STEPS = [
  {
    number: "01",
    title: "Create Your Expo",
    description:
      "Set up your exhibition workspace and add the essential event information.",
    borderClass: "border-ink-black",
  },
  {
    number: "02",
    title: "Build Your Team",
    description:
      "Invite members and assign Admin, Manager and Member responsibilities.",
    borderClass: "border-ivory-border",
  },
  {
    number: "03",
    title: "Organize Everything",
    description:
      "Create tasks, coordinate conversations, allocate booths and schedule presentations.",
    borderClass: "border-ivory-border",
  },
  {
    number: "04",
    title: "Manage With Clarity",
    description:
      "Monitor progress, coordinate visitors and keep every activity organized.",
    borderClass: "border-dusty-teal",
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="py-16 md:py-28 border-b border-ivory-border scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg">
        <div className="max-w-2xl mb-12 md:mb-14 flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
            YOUR EXPO, ORGANIZED
          </span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-ink-black text-balance">
            From planning to execution, without the chaos.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.number}
              className={`flex flex-col gap-gutter-md pt-gutter-lg border-t-2 ${step.borderClass}`}
            >
              <span className="font-mono text-mono-sm text-dusty-teal-deep tabular-nums">
                {step.number}
              </span>
              <h3 className="font-title text-title-lg text-ink-black">
                {step.title}
              </h3>
              <p className="font-body text-body-md text-ivory-muted">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
