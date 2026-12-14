import Image from "next/image";
import Link from "next/link";
import { caseNumber } from "@/components/cases/case-card";
import { CrimeTape } from "@/components/home/crime-tape";

export function Hero({ featuredCase, caseCount }) {
  return (
    <section className="bg-stripes relative overflow-hidden border-b border-line">
      <CrimeTape className="-right-40 bottom-24 w-[140%] rotate-[-14deg] md:w-[90%]" />
      <CrimeTape className="top-0 -right-24 hidden h-[140%] w-auto origin-top-left rotate-90 md:block" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pt-16 pb-28 md:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-24 lg:pb-36">
        <div>
          <p className="eyebrow animate-fade-up">Classified /// Top secret</p>

          <h1 className="display mt-6 animate-fade-up bg-gradient-to-b from-foreground via-foreground to-muted/60 bg-clip-text text-[6.5rem] text-transparent [animation-delay:100ms] sm:text-[9rem] lg:text-[11rem]">
            Solve
            <br />
            the case
          </h1>

          <blockquote className="mt-8 max-w-md animate-fade-up border-l border-accent pl-5 font-mono text-sm leading-relaxed text-muted [animation-delay:200ms]">
            {'"The immersive digital murder mystery. Examine the evidence, interrogate the suspects, and '}
            <span className="text-foreground">{'name the one who did it."'}</span>
          </blockquote>

          <div className="mt-10 flex animate-fade-up flex-wrap gap-4 [animation-delay:300ms]">
            <Link href="/cases" className="btn btn-light px-8 py-4 text-xl">
              Start Investigation
              <span aria-hidden="true">{"->"}</span>
            </Link>
            <a href="#case-files" className="btn btn-ghost px-8 py-4 text-xl">
              Explore Case Files
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:400ms]">
          <div
            role="status"
            className="absolute -top-6 -right-2 z-10 w-56 rounded-sm border border-accent/50 bg-background/95 p-3 shadow-2xl shadow-primary/30 sm:-right-10"
          >
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] text-accent uppercase">
              <span className="size-1.5 animate-blink rounded-full bg-accent" aria-hidden="true" />
              Evidence under review
            </p>
            <div className="mt-2 h-1 bg-line">
              <div className="h-full w-2/3 bg-accent" />
            </div>
          </div>

          <div className="overflow-hidden rounded-md border border-line bg-surface shadow-2xl shadow-black">
            <div className="relative aspect-[4/5]">
              <Image
                src="/images/hero-suspect.png"
                alt="Black and white portrait of a stern suspect in harsh shadow"
                fill
                priority
                sizes="(min-width: 1024px) 384px, 90vw"
                className="object-cover grayscale"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="inline-flex items-center gap-2 rounded-sm bg-primary px-2 py-1 font-mono text-[10px] tracking-[0.2em] text-foreground uppercase">
                  {featuredCase ? caseNumber(featuredCase.id) : "Case archive"}
                </p>
                <p className="display mt-3 text-5xl text-balance">
                  {featuredCase ? featuredCase.title : "The truth is on file"}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-2 p-3">
              <div className="rounded-sm bg-elevated p-3">
                <dt className="label-mono">Files open</dt>
                <dd className="mt-1 font-display text-3xl leading-none">
                  {String(caseCount).padStart(2, "0")}
                </dd>
              </div>
              <div className="rounded-sm bg-elevated p-3">
                <dt className="label-mono">Interrogation</dt>
                <dd className="mt-1 font-display text-3xl leading-none">AI-led</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
