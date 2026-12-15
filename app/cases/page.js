import { CaseCard } from "@/components/cases/case-card";
import { LockedCaseCard } from "@/components/cases/locked-case-card";
import { Reveal } from "@/components/home/reveal";
import { listCaseSummaries } from "@/lib/cases-db";
import {
  getPlayerProgression,
  isOriginalCase,
  LOCKED_CASE_MESSAGE,
} from "@/lib/progression";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Case Files | CaseMind",
  description: "Browse the CaseMind archive and choose your next investigation.",
};

export default async function CasesPage({ searchParams }) {
  const { auth: authStatus } = await searchParams;
  const supabase = await createClient();
  const [
    cases,
    {
      data: { user },
    },
  ] = await Promise.all([listCaseSummaries(), supabase.auth.getUser()]);

  const progression = await getPlayerProgression(supabase, user?.id);
  const additionalCases = cases.filter((caseItem) => !isOriginalCase(caseItem.id));
  const lockedCount = progression.hasUnlockedAdditionalCases
    ? 0
    : additionalCases.length;

  return (
    <main className="bg-stripes flex-1 overflow-x-clip px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        {authStatus === "registered" && (
          <div role="status" className="notice-ok mb-8 flex items-center gap-3">
            <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            Account created successfully! Welcome to CaseMind.
          </div>
        )}

        {authStatus === "login" && (
          <div role="status" className="notice-ok mb-8 flex items-center gap-3">
            <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            Login successful! Welcome back, detective.
          </div>
        )}

        <header className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-10">
          <div>
            <p className="eyebrow animate-slide-left">Archive /// Restricted access</p>
            <h1 className="display mt-5 animate-hero-title text-7xl [animation-delay:80ms] md:text-9xl">
              Case files
            </h1>
            <p className="mt-4 max-w-xl animate-slide-left leading-relaxed text-muted [animation-delay:160ms]">
              Investigate the evidence, question suspects, and uncover the truth.
            </p>
          </div>

          <dl className="flex animate-slide-right gap-8 font-mono text-xs tracking-[0.15em] uppercase [animation-delay:180ms]">
            <div>
              <dt className="text-muted">Records</dt>
              <dd className="mt-1 font-display text-4xl tracking-normal text-foreground tabular-nums">
                {String(cases.length).padStart(2, "0")}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Status</dt>
              <dd className="mt-1 font-display text-4xl tracking-normal text-accent">
                {lockedCount > 0 ? "Tier 1" : "Open"}
              </dd>
            </div>
          </dl>
        </header>

        {additionalCases.length > 0 && (
          <div
            role="status"
            className={`mt-8 flex flex-wrap items-center justify-between gap-3 rounded-sm border px-4 py-3 font-mono text-xs tracking-[0.12em] uppercase ${
              lockedCount > 0
                ? "border-accent/40 bg-primary/10 text-foreground"
                : "border-line bg-surface/80 text-muted"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              {lockedCount > 0
                ? LOCKED_CASE_MESSAGE
                : "Clearance granted — All published investigation files are unlocked."}
            </span>
            {lockedCount > 0 && (
              <span className="text-accent">
                {`${lockedCount} ${lockedCount === 1 ? "file" : "files"} locked`}
              </span>
            )}
          </div>
        )}

        {cases.length === 0 ? (
          <div className="mt-12 rounded-sm border border-dashed border-line p-12 text-center animate-dossier">
            <p className="display text-4xl">No cases are available yet</p>
            <p className="mt-2 text-sm text-muted">Check back soon.</p>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((caseItem, index) => {
              const locked =
                !isOriginalCase(caseItem.id) &&
                !progression.hasUnlockedAdditionalCases;

              return (
                <Reveal
                  key={caseItem.id}
                  variant="rise-scale"
                  delay={(index % 3) * 120}
                  duration={700}
                  className="flex"
                >
                  <div className="flex w-full [&>article]:w-full">
                    {locked ? (
                      <LockedCaseCard caseItem={caseItem} />
                    ) : (
                      <CaseCard caseItem={caseItem} />
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
