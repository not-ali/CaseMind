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
      <main className="bg-stripes flex flex-1 items-center justify-center px-6 py-20">
        <div className="max-w-lg text-center">
          <p className="eyebrow justify-center">File missing /// Error 404</p>
          <h1 className="display mt-5 text-7xl">Case not found</h1>

          <p className="mt-4 leading-relaxed text-muted">
            The investigation file you requested could not be found.
          </p>

          <Link
            href="/cases"
            className="btn btn-light mt-8 px-6 py-3 text-lg"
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
