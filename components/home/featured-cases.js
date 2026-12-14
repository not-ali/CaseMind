import Link from "next/link";
import { CaseCard } from "@/components/cases/case-card";

export function FeaturedCases({ cases }) {
  return (
    <section id="case-files" aria-labelledby="case-files-heading" className="scroll-mt-20 border-b border-line">
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Featured /// Active files</p>
            <h2 id="case-files-heading" className="display mt-4 text-6xl md:text-7xl">
              Case files
            </h2>
          </div>
          <Link href="/cases" className="btn btn-ghost btn-sm">
            View full archive
            <span aria-hidden="true">{"->"}</span>
          </Link>
        </div>

        {cases.length === 0 ? (
          <div className="mt-12 rounded-sm border border-dashed border-line p-10 text-center">
            <p className="display text-3xl">No files on record</p>
            <p className="mt-2 text-sm text-muted">New investigations are being prepared. Check back soon.</p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((caseItem) => (
              <CaseCard key={caseItem.id} caseItem={caseItem} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
