import { FastestTimes } from "@/components/highscores/fastest-times";
import { LeaderboardTable } from "@/components/highscores/leaderboard-table";
import { loadHighScores } from "@/lib/leaderboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "High Scores | CaseMind",
  description: "The fastest detectives in CaseMind, ranked by correct solves.",
};

export default async function HighScoresPage() {
  const { ranking, fastestByCase } = await loadHighScores();

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10">
          <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
            CaseMind
          </p>

          <h1 className="mt-3 text-4xl font-bold">High Scores</h1>

          <p className="mt-3 max-w-2xl text-zinc-400">
            Detectives are ranked by correct solves, then by how quickly they reached each solution.
          </p>
        </header>

        <LeaderboardTable ranking={ranking} />

        <h2 className="mt-12 text-xl font-semibold">Fastest Solves by Case</h2>

        <FastestTimes cases={fastestByCase} />
      </div>
    </main>
  );
}
