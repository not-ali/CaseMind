import { createAdminClient } from "@/utils/supabase/admin";
import { listCaseSummaries } from "@/lib/cases-db";

const RANKING_LIMIT = 25;
const FASTEST_PER_CASE_LIMIT = 5;

async function loadCorrectSolves() {
  const { data, error } = await createAdminClient()
    .from("player_progress")
    .select("user_id, case_id, elapsed_seconds, profiles!inner(username, display_name)")
    .eq("outcome", "correct")
    .order("elapsed_seconds", { ascending: true });

  if (error) {
    throw new Error(`Could not load high scores: ${error.message}`);
  }

  return data;
}

// A player's best time on each case counts once, regardless of how many variations they solved.
function keepFastestSolvePerPlayerAndCase(solves) {
  const fastest = new Map();

  for (const solve of solves) {
    const key = `${solve.user_id}:${solve.case_id}`;
    const current = fastest.get(key);

    if (!current || solve.elapsed_seconds < current.elapsed_seconds) {
      fastest.set(key, solve);
    }
  }

  return [...fastest.values()];
}

function buildRanking(fastestSolves) {
  const players = new Map();

  for (const solve of fastestSolves) {
    const player = players.get(solve.user_id) ?? {
      userId: solve.user_id,
      username: solve.profiles.username,
      displayName: solve.profiles.display_name,
      casesSolved: 0,
      totalSeconds: 0,
    };

    player.casesSolved += 1;
    player.totalSeconds += solve.elapsed_seconds;
    players.set(solve.user_id, player);
  }

  return [...players.values()]
    .sort(
      (a, b) =>
        b.casesSolved - a.casesSolved || a.totalSeconds - b.totalSeconds
    )
    .slice(0, RANKING_LIMIT);
}

function buildFastestByCase(fastestSolves, cases) {
  return cases.map((caseItem) => ({
    caseId: caseItem.id,
    title: caseItem.title,
    entries: fastestSolves
      .filter((solve) => solve.case_id === caseItem.id)
      .sort((a, b) => a.elapsed_seconds - b.elapsed_seconds)
      .slice(0, FASTEST_PER_CASE_LIMIT)
      .map((solve) => ({
        userId: solve.user_id,
        username: solve.profiles.username,
        displayName: solve.profiles.display_name,
        elapsedSeconds: solve.elapsed_seconds,
      })),
  }));
}

export async function loadHighScores() {
  const [solves, cases] = await Promise.all([
    loadCorrectSolves(),
    listCaseSummaries(),
  ]);

  const fastestSolves = keepFastestSolvePerPlayerAndCase(solves);

  return {
    ranking: buildRanking(fastestSolves),
    fastestByCase: buildFastestByCase(fastestSolves, cases),
  };
}
