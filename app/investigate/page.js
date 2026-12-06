import Link from "next/link";
import { InvestigationBoard } from "@/components/investigation/investigation-board";
import { loadPlayerInvestigation } from "@/lib/investigation-board";

export default async function InvestigatePage({ searchParams }) {
  const params = await searchParams;
  const caseId = Number(params.case ?? 1);
  const parsedPreviousIndex = Number(params.prev);
  const previousIndex = Number.isInteger(parsedPreviousIndex)
    ? parsedPreviousIndex
    : null;

  const investigation = await loadPlayerInvestigation(caseId, previousIndex);

  if (!investigation) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6 py-12 text-white">
        <div className="max-w-lg text-center">
          <h1 className="text-3xl font-bold">Case Not Found</h1>

          <p className="mt-4 text-neutral-400">
            The investigation file you requested could not be found.
          </p>

          <Link
            href="/cases"
            className="mt-6 inline-block rounded-lg bg-white px-5 py-3 font-semibold text-black transition hover:bg-neutral-200"
          >
            Return to Cases
          </Link>
        </div>
      </main>
    );
  }

  const { caseData, variation, board } = investigation;

  return (
    <InvestigationBoard
      key={`${caseData.id}-${variation.index}-${params.run ?? ""}`}
      caseData={caseData}
      variation={variation}
      initialBoard={board}
    />
  );
}
