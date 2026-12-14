const STEPS = [
  { title: "Discover the case", body: "Open a classified file and read the briefing on what happened." },
  { title: "Investigate evidence", body: "Inspect every item on record. Each one you examine is logged." },
  { title: "Interrogate suspects", body: "Question each suspect with preset lines or your own words." },
  { title: "Connect clues", body: "Pin evidence to your board and draw the links that matter." },
  { title: "Identify the culprit", body: "Make your accusation, explain your reasoning, and close the file." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="procedure-heading" className="border-b border-line bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <p className="eyebrow">Standard procedure</p>
        <h2 id="procedure-heading" className="display mt-4 text-6xl md:text-7xl">
          How it works
        </h2>

        <ol className="mt-14 grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((step, index) => (
            <li key={step.title} className="group flex flex-col bg-surface p-6 transition-colors hover:bg-elevated">
              <span className="font-mono text-xs tracking-[0.2em] text-accent">
                {`STEP ${String(index + 1).padStart(2, "0")}`}
              </span>
              <h3 className="display mt-6 text-3xl">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{step.body}</p>
              <span className="mt-6 block h-px w-8 bg-line transition-all duration-300 group-hover:w-full group-hover:bg-accent" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
