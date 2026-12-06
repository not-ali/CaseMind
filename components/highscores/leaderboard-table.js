export function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function LeaderboardTable({ ranking }) {
  return (
    <section
      aria-labelledby="overall-ranking-heading"
      className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6"
    >
      <h2 id="overall-ranking-heading" className="text-xl font-semibold">
        Top Detectives
      </h2>

      {ranking.length === 0 ? (
        <p className="mt-6 text-zinc-400">
          No cases have been solved yet. Be the first on the board.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">
              Players ranked by cases solved, then by total solve time
            </caption>

            <thead className="text-zinc-500">
              <tr>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Rank
                </th>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Detective
                </th>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Cases solved
                </th>
                <th scope="col" className="py-3 font-medium">
                  Total time
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-800">
              {ranking.map((player, index) => (
                <tr key={player.userId}>
                  <td className="py-3 pr-4 font-mono text-zinc-400">
                    {index + 1}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="font-medium text-white">
                      {player.displayName}
                    </span>{" "}
                    <span className="text-zinc-500">{`@${player.username}`}</span>
                  </td>
                  <td className="py-3 pr-4 tabular-nums">
                    {player.casesSolved}
                  </td>
                  <td className="py-3 font-mono tabular-nums">
                    {formatDuration(player.totalSeconds)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
