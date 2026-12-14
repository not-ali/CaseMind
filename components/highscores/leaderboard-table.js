export function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

const PODIUM_LABELS = ["Chief inspector", "Senior detective", "Detective"];

function PodiumCard({ player, rank }) {
  const isFirst = rank === 1;

  return (
    <li
      className={`relative flex flex-col overflow-hidden rounded-sm border p-6 ${
        isFirst ? "border-primary bg-primary/10" : "border-line bg-surface"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-4 right-3 font-display text-[9rem] leading-none ${
          isFirst ? "text-primary/40" : "text-foreground/5"
        }`}
      >
        {rank}
      </span>

      <p className={`font-mono text-xs tracking-[0.2em] uppercase ${isFirst ? "text-accent" : "text-muted"}`}>
        <span className="sr-only">{`Rank ${rank}: `}</span>
        {PODIUM_LABELS[rank - 1]}
      </p>

      <p className="display relative mt-8 truncate text-4xl">{player.displayName}</p>
      <p className="relative truncate font-mono text-xs text-muted">{`@${player.username}`}</p>

      <dl className="relative mt-6 grid grid-cols-2 gap-4 border-t border-line pt-4">
        <div>
          <dt className="label-mono">Solved</dt>
          <dd className="mt-1 font-display text-3xl leading-none tabular-nums">{player.casesSolved}</dd>
        </div>
        <div>
          <dt className="label-mono">Total time</dt>
          <dd className="mt-1 font-mono text-lg tabular-nums">{formatDuration(player.totalSeconds)}</dd>
        </div>
      </dl>
    </li>
  );
}

export function LeaderboardTable({ ranking }) {
  const podium = ranking.slice(0, 3);

  return (
    <section aria-labelledby="overall-ranking-heading" className="mt-12">
      <h2 id="overall-ranking-heading" className="sr-only">
        Top Detectives
      </h2>

      {ranking.length === 0 ? (
        <div className="rounded-sm border border-dashed border-line p-12 text-center">
          <p className="display text-4xl">The board is empty</p>
          <p className="mt-2 text-sm text-muted">No cases have been solved yet. Be the first on the board.</p>
        </div>
      ) : (
        <>
          <ol className="grid gap-4 md:grid-cols-3">
            {podium.map((player, index) => (
              <PodiumCard key={player.userId} player={player} rank={index + 1} />
            ))}
          </ol>

          <div className="panel mt-8 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <caption className="sr-only">
                Players ranked by cases solved, then by total solve time
              </caption>

              <thead className="border-b border-line bg-elevated">
                <tr className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
                  <th scope="col" className="px-5 py-3 font-medium">Rank</th>
                  <th scope="col" className="px-5 py-3 font-medium">Detective</th>
                  <th scope="col" className="px-5 py-3 font-medium">Cases solved</th>
                  <th scope="col" className="px-5 py-3 font-medium">Total time</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {ranking.map((player, index) => (
                  <tr key={player.userId} className="transition-colors hover:bg-elevated">
                    <td className={`px-5 py-4 font-mono ${index < 3 ? "text-accent" : "text-muted"}`}>
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-medium text-foreground">{player.displayName}</span>{" "}
                      <span className="font-mono text-xs text-muted">{`@${player.username}`}</span>
                    </td>
                    <td className="px-5 py-4 font-display text-2xl tabular-nums">{player.casesSolved}</td>
                    <td className="px-5 py-4 font-mono tabular-nums">{formatDuration(player.totalSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
