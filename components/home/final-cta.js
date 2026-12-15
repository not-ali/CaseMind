import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/home/reveal";

const DESTINATIONS = [
  {
    index: "01",
    label: "Rankings",
    badge: "Active archive",
    title: "Leaderboard",
    description: "Discover the detectives leading the rankings.",
    href: "/highscores",
    cta: "View rankings",
    treatment:
      "border-primary/70 bg-primary/10 hover:border-accent hover:bg-primary/15",
  },
  {
    index: "02",
    label: "Case archive",
    badge: "Active archive",
    title: "The Case Files",
    description:
      "Explore available investigations and discover the cases waiting to be solved.",
    href: "/cases",
    cta: "Browse case files",
    treatment: "border-line bg-surface/90 hover:border-accent hover:bg-elevated",
  },
  {
    index: "03",
    label: "Standard procedure",
    badge: "Field guide",
    title: "Investigation Protocol",
    description:
      "Learn the procedures, follow the evidence, and master the art of investigation.",
    href: "#standard-procedure",
    cta: "Review procedure",
    treatment: "border-line bg-surface/90 hover:border-accent hover:bg-elevated",
  },
  {
    index: "04",
    label: "Speed records",
    badge: "Active archive",
    title: "The Community",
    description: "See how other detectives perform.",
    href: "/highscores#fastest-heading",
    cta: "Compare case times",
    treatment: "border-line bg-surface/90 hover:border-accent hover:bg-elevated",
  },
];

export function FinalCta() {
  return (
    <section
      aria-labelledby="legacy-heading"
      className="relative overflow-hidden bg-background"
    >
      <Image
        src="/images/case-desk.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-20 grayscale motion-safe:animate-slow-drift"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-background via-background/85 to-background"
      />

      <div className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-40">
        <Reveal variant="zoom-in" duration={700} reversible>
          <div className="max-w-3xl">
            <p className="eyebrow">CaseMind /// The Detective&apos;s Legacy</p>
            <h2
              id="legacy-heading"
              className="display mt-5 text-6xl text-balance sm:text-7xl md:text-8xl"
            >
              Every investigation leaves a mark.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
              Some detectives solve the impossible. Some uncover the truth nobody else could find. Every completed investigation becomes part of your legacy.
            </p>
            <span
              aria-hidden="true"
              style={{ transform: "scaleX(var(--reveal-p, 0))" }}
              className="mt-8 block h-px w-28 origin-left bg-accent motion-reduce:!scale-x-100"
            />
          </div>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {DESTINATIONS.map((item, index) => {
            const cardContent = (
              <>
                <span
                  aria-hidden="true"
                  style={{ transform: "scaleX(var(--reveal-p, 0))" }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-accent transition-colors duration-300 group-hover:bg-foreground/90 motion-reduce:!scale-x-100"
                />

                <div>
                  <div className="flex items-center justify-between gap-4 font-mono text-xs tracking-[0.2em] uppercase">
                    <span className="text-accent">{`${item.index} · ${item.label}`}</span>
                    <span className="text-muted transition-colors duration-200 group-hover:text-foreground">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="display mt-5 text-4xl transition-[transform,translate] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 md:text-5xl">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
                    {item.description}
                  </p>
                </div>

                <p className="mt-8 inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-foreground uppercase transition-colors duration-200 group-hover:text-accent">
                  <span>{item.cta}</span>
                  <span
                    aria-hidden="true"
                    className="transition-[transform,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                  >
                    {"->"}
                  </span>
                </p>
              </>
            );

            const cardClassName = `card-motion group relative flex w-full flex-col justify-between overflow-hidden rounded-sm border p-7 hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-[0_22px_48px_-18px_rgba(139,23,40,0.35)] active:scale-[0.992] md:p-8 ${item.treatment}`;

            return (
              <Reveal
                key={item.title}
                variant={index % 2 === 0 ? "dossier-left" : "dossier-right"}
                delay={index * 110}
                duration={700}
                reversible
                className="flex"
              >
                {item.href.startsWith("#") ? (
                  <a href={item.href} className={cardClassName}>
                    {cardContent}
                  </a>
                ) : (
                  <Link href={item.href} className={cardClassName}>
                    {cardContent}
                  </Link>
                )}
              </Reveal>
            );
          })}
        </div>

        <Reveal variant="rise" delay={240} reversible>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-10">
            <p className="max-w-lg text-sm leading-relaxed text-muted">
              Every solved file adds to the bureau record. See where the fastest investigators stand today.
            </p>
            <Link
              href="/highscores"
              className="btn btn-crimson group shrink-0 whitespace-nowrap px-8 py-4 text-xl"
            >
              Explore the leaderboard
              <span
                aria-hidden="true"
                className="transition-[transform,translate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
              >
                {"->"}
              </span>
            </Link>
          </div>
        </Reveal>
      </div>

      <footer className="relative border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 font-mono text-[11px] tracking-[0.2em] text-muted uppercase md:px-8">
          <span>CaseMind /// Every detail matters</span>
          <span>File access restricted to registered detectives</span>
        </div>
      </footer>
    </section>
  );
}
