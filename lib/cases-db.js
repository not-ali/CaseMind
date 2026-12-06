import { createAdminClient } from "@/utils/supabase/admin";

export async function listCaseSummaries() {
  const { data, error } = await createAdminClient()
    .from("cases")
    .select("id, title, description")
    .order("id");

  if (error) {
    throw new Error(`Could not load cases: ${error.message}`);
  }

  return data;
}

export async function loadCaseRecord(caseId) {
  if (!Number.isInteger(caseId) || caseId < 1) {
    return null;
  }

  const { data, error } = await createAdminClient()
    .from("cases")
    .select("id, title, description, suspects, variations")
    .eq("id", caseId)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not load case ${caseId}: ${error.message}`);
  }

  return data;
}

export function pickVariationIndex(variationCount, previousIndex = null) {
  let nextIndex = Math.floor(Math.random() * variationCount);

  if (variationCount > 1 && previousIndex !== null) {
    while (nextIndex === previousIndex) {
      nextIndex = Math.floor(Math.random() * variationCount);
    }
  }

  return nextIndex;
}

// Returns only what the investigation screen may show: the chosen variation's
// evidence and suggested questions. Culprit and solution stay on the server.
export async function loadInvestigationCase(caseId, previousIndex = null) {
  const record = await loadCaseRecord(caseId);

  if (!record || !record.variations?.length) {
    return null;
  }

  const index = pickVariationIndex(record.variations.length, previousIndex);
  const variation = record.variations[index];

  return {
    caseData: {
      id: record.id,
      title: record.title,
      description: record.description,
      suspects: record.suspects,
    },
    variation: {
      index,
      evidence: variation.evidence ?? [],
      questions: variation.questions ?? {},
    },
  };
}
