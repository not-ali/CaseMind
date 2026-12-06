import Link from "next/link";

export function CaseCard({ caseItem }) {
  return (
    <div className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-zinc-700">
      <div className="mb-6 flex items-center justify-between">
        <span className="text-sm text-zinc-500">
          CASE #{String(caseItem.id).padStart(2, "0")}
        </span>

        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-400">
          Investigation
        </span>
      </div>

      <h2 className="text-xl font-semibold">{caseItem.title}</h2>

      <p className="mt-3 flex-1 text-sm leading-6 text-zinc-400">
        {caseItem.description}
      </p>

      <Link
        href={`/investigate?case=${caseItem.id}`}
        className="mt-8 block w-full rounded-lg bg-white px-4 py-3 text-center font-semibold text-black transition hover:bg-zinc-200"
      >
        Start Investigation
      </Link>
    </div>
  );
}
