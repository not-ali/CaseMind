import { CaseCard } from "@/components/cases/case-card";
import { listCaseSummaries } from "@/lib/cases-db";

export const metadata = {
  title: "Case Files | CaseMind",
  description: "Browse the CaseMind archive and choose your next investigation.",
};

export default async function CasesPage({ searchParams }) {
  const { auth: authStatus } = await searchParams;
  const cases = await listCaseSummaries();

  return (
    <main className="bg-stripes flex-1 px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        {authStatus === "registered" && (
          <div role="status" className="notice-ok mb-8 flex items-center gap-3 animate-fade-in">
            <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            Account created successfully! Welcome to CaseMind.
          </div>
        )}

        {authStatus === "login" && (
          <div role="status" className="notice-ok mb-8 flex items-center gap-3 animate-fade-in">
            <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            Login successful! Welcome back, detective.
          </div>
        )}

        <header className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-10">
          <div>
            <p className="eyebrow animate-fade-up">Archive /// Restricted access</p>
            <h1 className="display mt-5 animate-fade-up text-7xl [animation-delay:100ms] md:text-9xl">
              Case files
            </h1>
            <p className="mt-4 max-w-xl animate-fade-up leading-relaxed text-muted [animation-delay:200ms]">
              Investigate the evidence, question suspects, and uncover the truth.
            </p>
          </div>

          <dl className="flex gap-8 font-mono text-xs tracking-[0.15em] uppercase">
            <div>
              <dt className="text-muted">Records</dt>
              <dd className="mt-1 font-display text-4xl tracking-normal text-foreground">
                {String(cases.length).padStart(2, "0")}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Status</dt>
              <dd className="mt-1 font-display text-4xl tracking-normal text-accent">Open</dd>
            </div>
          </dl>
        </header>

        {cases.length === 0 ? (
          <div className="mt-12 rounded-sm border border-dashed border-line p-12 text-center">
            <p className="display text-4xl">No cases are available yet</p>
            <p className="mt-2 text-sm text-muted">Check back soon.</p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((caseItem) => (
              <CaseCard key={caseItem.id} caseItem={caseItem} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
