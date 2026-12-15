export const ORIGINAL_CASE_IDS = [1, 2, 3];
export const ORIGINAL_CASE_ID_SET = new Set(ORIGINAL_CASE_IDS);

export const LOCKED_CASE_MESSAGE =
  "CLASSIFIED — Complete one of the original three investigations to unlock additional cases.";

export function isOriginalCase(caseId) {
  const numericId = Number(caseId);
  return Number.isInteger(numericId) && ORIGINAL_CASE_ID_SET.has(numericId);
}

export async function getPlayerProgression(supabase, userId) {
  if (!userId) {
    return {
      completedOriginalCaseIds: [],
      hasUnlockedAdditionalCases: false,
    };
  }

  const { data, error } = await supabase
    .from("player_progress")
    .select("case_id")
    .eq("user_id", userId)
    .in("case_id", ORIGINAL_CASE_IDS)
    .eq("outcome", "correct")
    .eq("status", "completed");

  if (error) {
    throw new Error(`Could not load player progression: ${error.message}`);
  }

  const completedOriginalCaseIds = [
    ...new Set((data ?? []).map((row) => Number(row.case_id))),
  ].sort((a, b) => a - b);

  return {
    completedOriginalCaseIds,
    hasUnlockedAdditionalCases: completedOriginalCaseIds.length > 0,
  };
}

export async function canPlayerAccessCase(supabase, userId, caseId) {
  const numericId = Number(caseId);

  if (!Number.isInteger(numericId) || numericId < 1) {
    return false;
  }

  if (isOriginalCase(numericId)) {
    return Boolean(userId);
  }

  if (!userId) {
    return false;
  }

  const { data, error } = await supabase
    .from("player_progress")
    .select("case_id")
    .eq("user_id", userId)
    .in("case_id", ORIGINAL_CASE_IDS)
    .eq("outcome", "correct")
    .eq("status", "completed")
    .limit(1);

  if (error) {
    throw new Error(`Could not verify case access: ${error.message}`);
  }

  return Array.isArray(data) && data.length > 0;
}
