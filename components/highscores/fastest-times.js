import { formatDuration } from "@/components/highscores/leaderboard-table";

export function FastestTimes({ cases }) {
  return (
    <div className="mt-6 grid gap-6 md:grid-cols-3">
      {cases.map((caseItem) => (
        <section
          key={caseItem.caseId}
          aria-labelledby={`case-${caseItem.caseId}-heading`}
          className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
        >
          <p className="font-mono text-sm text-zinc-500">
            {`CASE ${String(caseItem.caseId).padStart(2, "0")}`}
          </p>

          <h3
            id={`case-${caseItem.caseId}-heading`}
            className="mt-2 text-lg font-semibold"
          >
            {caseItem.title}
          </h3>

          {caseItem.entries.length === 0 ? (
            <p className="mt-4 text-sm text-zinc-500">No solves yet.</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {caseItem.entries.map((entry, index) => (
                <li
                  key={entry.userId}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="truncate text-zinc-300">
                    <span className="mr-2 font-mono text-zinc-500">
                      {`${index + 1}.`}
                    </span>
                    {entry.displayName}
                  </span>

                  <span className="font-mono tabular-nums text-white">
                    {formatDuration(entry.elapsedSeconds)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </div>
  );
}
