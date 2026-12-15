import Link from "next/link";
import { CaseCard } from "@/components/cases/case-card";
import { Reveal } from "@/components/home/reveal";

export function FeaturedCases({ cases }) {
  return (
    <section
      id="case-files"
      aria-labelledby="case-files-heading"
      className="scroll-mt-20 overflow-x-clip border-b border-line"
    >
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-28">
        <Reveal variant="from-left" duration={650} reversible>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Open cases /// Featured files</p>
              <h2
                id="case-files-heading"
                className="display mt-4 text-6xl text-balance md:text-7xl"
              >
                Open cases
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-muted">
                Begin with the original three case files on record. Examine the evidence, question every suspect, and close the file.
              </p>
            </div>

            <Link
              href="/cases"
              className="btn btn-light group shrink-0 whitespace-nowrap"
            >
              View all cases
              <span
                aria-hidden="true"
                className="transition-[transform,translate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1"
              >
                {"->"}
              </span>
            </Link>
          </div>
        </Reveal>

        {cases.length === 0 ? (
          <div className="mt-12 rounded-sm border border-dashed border-line p-10 text-center">
            <p className="display text-3xl">No files on record</p>
            <p className="mt-2 text-sm text-muted">
              New investigations are being prepared. Check back soon.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((caseItem, index) => (
              <Reveal
                key={caseItem.id}
                variant="rise-scale"
                delay={index * 150}
                duration={750}
                reversible
                className="flex"
              >
                <div className="flex w-full [&>article]:w-full">
                  <CaseCard caseItem={caseItem} />
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
