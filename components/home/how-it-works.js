import { Reveal } from "@/components/home/reveal";

const STEPS = [
  {
    phase: "Phase 01",
    tag: "Briefing",
    title: "Discover the case",
    body: "Open a classified file and read the briefing on what happened.",
    barWidth: "w-8",
  },
  {
    phase: "Phase 02",
    tag: "Forensics",
    title: "Investigate evidence",
    body: "Inspect every item on record. Each one you examine is logged.",
    barWidth: "w-12",
  },
  {
    phase: "Phase 03",
    tag: "Questioning",
    title: "Interrogate suspects",
    body: "Question each suspect with preset lines or your own words.",
    barWidth: "w-16",
  },
  {
    phase: "Phase 04",
    tag: "Synthesis",
    title: "Connect clues",
    body: "Pin evidence to your board and draw the links that matter.",
    barWidth: "w-20",
  },
  {
    phase: "Phase 05",
    tag: "Resolution",
    title: "Identify the culprit",
    body: "Make your accusation, explain your reasoning, and close the file.",
    barWidth: "w-24",
  },
];

const INVESTIGATION_PILLARS = [
  {
    code: "01",
    label: "Live Interrogation",
    detail:
      "Question suspects using suggested lines of inquiry or press them in your own words. Each suspect responds strictly from their role, background, and what they know.",
  },
  {
    code: "02",
    label: "Evidence Wall & Notes",
    detail:
      "Every examined item is logged automatically. Arrange clues on your corkboard, map connections between statements, and keep field notes synced to your active file.",
  },
  {
    code: "03",
    label: "Timed Case Closure",
    detail:
      "The bureau clock starts when you open a dossier. Weigh contradictions carefully before naming a culprit—clean, rapid solves set the record on the leaderboard.",
  },
];

const PROTOCOL_SPECS = [
  { label: "Procedure", value: "05 Stages" },
  { label: "Case Files", value: "Multi-Variation" },
  { label: "Verdict", value: "Reasoned Proof" },
];

export function HowItWorks() {
  return (
    <section
      id="standard-procedure"
      aria-labelledby="procedure-heading"
      className="bg-stripes relative scroll-mt-20 overflow-hidden border-b border-line bg-surface"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-background/60 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
        <div className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <Reveal variant="from-left" duration={700} reversible className="flex flex-col">
            <p className="eyebrow">Standard procedure</p>
            <h2
              id="procedure-heading"
              className="display mt-4 text-6xl text-balance md:text-7xl"
            >
              How it works
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted md:text-base">
              Every investigation unfolds in sequence. Move deliberately from the initial crime briefing to the evidence wall, press suspects until their stories fracture, and put a substantiated name on the file.
            </p>

            <div className="mt-7 flex flex-col divide-y divide-line rounded-sm border border-line bg-background/75">
              {INVESTIGATION_PILLARS.map((item) => (
                <div
                  key={item.code}
                  className="group/pillar flex gap-4 px-5 py-4 transition-colors duration-200 hover:bg-surface/70"
                >
                  <span className="pt-0.5 font-mono text-xs tracking-[0.15em] text-accent tabular-nums transition-[transform,translate] duration-250 ease-out group-hover/pillar:translate-x-0.5">
                    {item.code}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-mono text-xs font-medium tracking-[0.16em] text-foreground uppercase">
                      {item.label}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-5">
              {PROTOCOL_SPECS.map((spec) => (
                <div key={spec.label}>
                  <dt className="label-mono">{spec.label}</dt>
                  <dd className="mt-1 font-display text-2xl leading-none tracking-wide text-foreground md:text-[1.65rem]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <ol className="relative flex flex-col gap-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <Reveal
                  variant="dossier-right"
                  delay={index * 115}
                  duration={650}
                  reversible
                >
                  <article className="card-motion group relative rounded-sm border border-line bg-background/90 px-5 py-4 hover:-translate-x-1 hover:scale-[1.01] hover:border-accent/70 hover:bg-background hover:shadow-[0_14px_30px_-14px_rgba(0,0,0,0.8)] md:px-6 md:py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase">
                          {`${step.phase} · ${step.tag}`}
                        </span>

                        <h3 className="display mt-1.5 text-2xl text-balance transition-colors duration-200 group-hover:text-foreground md:text-[1.75rem]">
                          {step.title}
                        </h3>

                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {step.body}
                        </p>
                      </div>

                      <span className="shrink-0 font-display text-3xl leading-none text-foreground/20 tabular-nums transition-[color,transform,scale] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:text-accent/85 md:text-4xl">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`mt-3 block h-px ${step.barWidth} bg-primary/70 transition-[width,background-color] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full group-hover:bg-accent`}
                    />
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background to-transparent"
      />
    </section>
  );
}
