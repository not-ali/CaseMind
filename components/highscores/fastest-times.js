import { formatDuration } from "@/components/highscores/leaderboard-table";
import { Reveal } from "@/components/home/reveal";

export function FastestTimes({ cases }) {
  if (cases.length === 0) {
    return <p className="mt-8 text-sm text-muted">No cases on record yet.</p>;
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {cases.map((caseItem, index) => (
        <Reveal
          key={caseItem.caseId}
          variant="rise-scale"
          delay={(index % 3) * 110}
          duration={680}
          className="flex"
        >
          <section
            aria-labelledby={`case-${caseItem.caseId}-heading`}
            className="panel card-motion group w-full p-6 hover:-translate-y-1 hover:scale-[1.012] hover:border-accent/70 hover:shadow-[0_18px_38px_-16px_rgba(0,0,0,0.8)]"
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
                {caseItem.entries.map((entry, entryIndex) => (
                  <li
                    key={entry.userId}
                    className="-mx-2 flex items-center justify-between gap-3 rounded-sm px-2 py-3 text-sm transition-colors duration-150 hover:bg-elevated"
                  >
                    <span className="truncate text-foreground">
                      <span className={`mr-3 font-mono text-xs tabular-nums ${entryIndex === 0 ? "text-accent" : "text-muted"}`}>
                        {String(entryIndex + 1).padStart(2, "0")}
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
        </Reveal>
      ))}
    </div>
  );
}
