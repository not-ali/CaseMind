import Image from "next/image";
import Link from "next/link";
import { caseNumber } from "@/components/cases/case-card";
import { CrimeTape } from "@/components/home/crime-tape";
import { HeroScrollLayer } from "@/components/home/hero-scroll";

export function Hero({ featuredCase, caseCount }) {
  return (
    <section className="bg-stripes relative overflow-hidden border-b border-line">
      <CrimeTape className="-right-40 bottom-24 w-[140%] rotate-[-14deg] md:w-[90%]" />
      <CrimeTape className="top-0 -right-24 hidden h-[140%] w-auto origin-top-left rotate-90 md:block" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pt-14 pb-24 sm:gap-14 sm:pt-16 sm:pb-28 md:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-24 lg:pb-36">
        <HeroScrollLayer direction="left">
          <p className="eyebrow animate-slide-left">Classified /// Top secret</p>

          <h1 className="display mt-6 animate-hero-title bg-gradient-to-b from-foreground via-foreground to-muted/60 bg-clip-text text-[4.75rem] text-transparent [animation-delay:90ms] sm:text-[7.75rem] lg:text-[10.5rem]">
            Solve
            <br />
            the case
          </h1>

          <blockquote className="mt-7 max-w-md animate-slide-left border-l border-accent pl-5 font-mono text-sm leading-relaxed text-muted [animation-delay:180ms] sm:mt-8">
            {'"The immersive digital murder mystery. Examine the evidence, interrogate the suspects, and '}
            <span className="text-foreground">{'name the one who did it."'}</span>
          </blockquote>

          <div className="mt-9 flex animate-fade-up flex-wrap gap-4 [animation-delay:260ms] sm:mt-10">
            <Link
              href="/cases"
              className="btn btn-light group px-7 py-4 text-lg sm:px-8 sm:text-xl"
            >
              Start Investigation
              <span
                aria-hidden="true"
                className="transition-[transform,translate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
              >
                {"->"}
              </span>
            </Link>
            <a
              href="#case-files"
              className="btn btn-ghost px-7 py-4 text-lg sm:px-8 sm:text-xl"
            >
              Explore Case Files
            </a>
          </div>
        </HeroScrollLayer>

        <HeroScrollLayer direction="right">
          <div className="group/hero-card relative mx-auto mt-4 w-full max-w-sm animate-dossier [animation-delay:210ms] lg:mt-0">
            <div
              role="status"
              className="absolute -top-5 right-0 z-10 w-52 rounded-sm border border-accent/50 bg-background/95 p-3 shadow-2xl shadow-primary/30 transition-[transform,translate] duration-450 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/hero-card:-translate-y-1 sm:-top-6 sm:-right-8 sm:w-56"
            >
              <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] text-accent uppercase">
                <span className="size-1.5 animate-blink rounded-full bg-accent" aria-hidden="true" />
                Evidence under review
              </p>
              <div className="mt-2 h-1 overflow-hidden bg-line">
                <div className="h-full w-2/3 origin-left bg-accent animate-line-draw [animation-delay:420ms]" />
              </div>
            </div>

            <div className="card-motion overflow-hidden rounded-md border border-line bg-surface shadow-2xl shadow-black group-hover/hero-card:-translate-y-1 group-hover/hero-card:scale-[1.012] group-hover/hero-card:border-primary/70">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src="/images/hero-suspect.png"
                  alt="Black and white portrait of a stern suspect in harsh shadow"
                  fill
                  priority
                  sizes="(min-width: 1024px) 384px, 90vw"
                  className="object-cover grayscale transition-[transform,scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/hero-card:scale-[1.035]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="inline-flex items-center gap-2 rounded-sm bg-primary px-2 py-1 font-mono text-[10px] tracking-[0.2em] text-foreground uppercase">
                    {featuredCase ? caseNumber(featuredCase.id) : "Case archive"}
                  </p>
                  <p className="display mt-3 text-4xl text-balance sm:text-5xl">
                    {featuredCase ? featuredCase.title : "The truth is on file"}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-2 p-3">
                <div className="rounded-sm bg-elevated p-3 transition-colors duration-200 group-hover/hero-card:bg-elevated/90">
                  <dt className="label-mono">Files open</dt>
                  <dd className="mt-1 font-display text-3xl leading-none tabular-nums">
                    {String(caseCount).padStart(2, "0")}
                  </dd>
                </div>
                <div className="rounded-sm bg-elevated p-3 transition-colors duration-200 group-hover/hero-card:bg-elevated/90">
                  <dt className="label-mono">Interrogation</dt>
                  <dd className="mt-1 font-display text-3xl leading-none">AI-led</dd>
                </div>
              </dl>
            </div>
          </div>
        </HeroScrollLayer>
      </div>
    </section>
  );
}
