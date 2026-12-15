import { Reveal } from "@/components/home/reveal";

export function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

const PODIUM_LABELS = ["Chief inspector", "Senior detective", "Detective"];

function PodiumCard({ player, rank }) {
  const isFirst = rank === 1;
  const variant = isFirst ? "zoom-in" : "rise-scale";
  const delay = isFirst ? 0 : (rank - 1) * 110;

  return (
    <Reveal as="li" variant={variant} delay={delay} duration={700} className="flex">
      <div
        className={`card-motion group relative flex w-full flex-col overflow-hidden rounded-sm border p-6 hover:-translate-y-1.5 hover:scale-[1.015] hover:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.85)] ${
          isFirst
            ? "border-primary bg-primary/10 hover:border-accent hover:bg-primary/15 hover:shadow-[0_20px_44px_-16px_rgba(139,23,40,0.38)]"
            : "border-line bg-surface hover:border-accent/60 hover:bg-elevated/80"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[revealed=true]/reveal:scale-x-100 motion-reduce:scale-x-100 ${
            isFirst ? "opacity-100" : "opacity-55 group-hover:opacity-100"
          }`}
        />

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-4 right-3 font-display text-[9rem] leading-none transition-[transform,scale,color] duration-450 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
            isFirst
              ? "text-primary/40 group-hover:text-accent/45"
              : "text-foreground/5 group-hover:text-foreground/10"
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
      </div>
    </Reveal>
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
        <div className="rounded-sm border border-dashed border-line p-12 text-center animate-dossier">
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

          <Reveal variant="rise" delay={140} duration={700}>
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
                    <tr
                      key={player.userId}
                      style={{ animationDelay: `${Math.min(index, 14) * 45 + 120}ms` }}
                      className={`group animate-slide-left transition-colors duration-200 hover:bg-elevated ${
                        index === 0 ? "bg-primary/5" : ""
                      }`}
                    >
                      <td
                        className={`px-5 py-4 font-mono tabular-nums transition-[transform,translate] duration-200 ease-out group-hover:translate-x-0.5 ${
                          index < 3 ? "text-accent" : "text-muted"
                        }`}
                      >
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
          </Reveal>
        </>
      )}
    </section>
  );
}
