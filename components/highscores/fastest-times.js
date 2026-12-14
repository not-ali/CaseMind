import { formatDuration } from "@/components/highscores/leaderboard-table";

export function FastestTimes({ cases }) {
  if (cases.length === 0) {
    return <p className="mt-8 text-sm text-muted">No cases on record yet.</p>;
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {cases.map((caseItem) => (
        <section
          key={caseItem.caseId}
          aria-labelledby={`case-${caseItem.caseId}-heading`}
          className="panel p-6 transition-colors hover:border-primary"
        >
          <p className="font-mono text-xs tracking-[0.2em] text-accent">
            {`CM-${String(caseItem.caseId).padStart(2, "0")}`}
          </p>

          <h3 id={`case-${caseItem.caseId}-heading`} className="display mt-2 text-3xl">
            {caseItem.title}
          </h3>

          {caseItem.entries.length === 0 ? (
            <p className="mt-5 border-t border-line pt-4 text-sm text-muted">No solves yet.</p>
          ) : (
            <ol className="mt-5 divide-y divide-line border-t border-line">
              {caseItem.entries.map((entry, index) => (
                <li key={entry.userId} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="truncate text-foreground">
                    <span className={`mr-3 font-mono text-xs ${index === 0 ? "text-accent" : "text-muted"}`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {entry.displayName}
                  </span>

                  <span className="font-mono tabular-nums text-foreground">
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
