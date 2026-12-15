import { FastestTimes } from "@/components/highscores/fastest-times";
import { LeaderboardTable } from "@/components/highscores/leaderboard-table";
import { Reveal } from "@/components/home/reveal";
import { loadHighScores } from "@/lib/leaderboard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "High Scores | CaseMind",
  description: "The fastest detectives in CaseMind, ranked by correct solves.",
};

export default async function HighScoresPage() {
  const { ranking, fastestByCase } = await loadHighScores();

  return (
    <main className="bg-stripes flex-1 overflow-x-clip px-5 py-14 md:px-8 md:py-20">
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-line pb-10">
          <p className="eyebrow animate-slide-left">Bureau rankings</p>

          <h1 className="display mt-5 animate-hero-title text-7xl [animation-delay:80ms] md:text-9xl">
            Top investigators
          </h1>

          <p className="mt-4 max-w-2xl animate-slide-left leading-relaxed text-muted [animation-delay:160ms]">
            Detectives are ranked by correct solves, then by how quickly they reached each solution.
          </p>
        </header>

        <LeaderboardTable ranking={ranking} />

        <section aria-labelledby="fastest-heading" className="mt-20">
          <Reveal variant="from-left" duration={650}>
            <p className="eyebrow">Speed records</p>
            <h2 id="fastest-heading" className="display mt-4 text-5xl md:text-6xl">
              Fastest solves by case
            </h2>
          </Reveal>

          <FastestTimes cases={fastestByCase} />
        </section>
      </div>
    </main>
  );
}
