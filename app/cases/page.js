import { CaseCard } from "@/components/cases/case-card";
import { listCaseSummaries } from "@/lib/cases-db";

export default async function CasesPage({ searchParams }) {
  const { auth: authStatus } = await searchParams;
  const cases = await listCaseSummaries();

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {authStatus === "registered" && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300"
          >
            Account created successfully! Welcome to CaseMind.
          </div>
        )}

        {authStatus === "login" && (
          <div
            role="status"
            className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300"
          >
            Login successful! Welcome back, detective.
          </div>
        )}

        <div className="mb-10">
          <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
            CASE MIND
          </p>

          <h1 className="mt-3 text-4xl font-bold">
            Choose Your Case
          </h1>

          <p className="mt-3 text-zinc-400">
            Investigate the evidence, question suspects, and uncover the truth.
          </p>
        </div>

        {cases.length === 0 ? (
          <p className="text-zinc-400">
            No cases are available yet. Check back soon.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {cases.map((caseItem) => (
              <CaseCard key={caseItem.id} caseItem={caseItem} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
