import { createAdminClient } from "@/utils/supabase/admin";

const ADMIN_CASE_COLUMNS =
  "id, title, description, suspects, variations, updated_at";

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

export async function listCasesForAdmin() {
  const { data, error } = await createAdminClient()
    .from("cases")
    .select(ADMIN_CASE_COLUMNS)
    .order("id");

  if (error) {
    throw new Error(`Could not load cases: ${error.message}`);
  }

  return data;
}

export async function createCase(fields) {
  const admin = createAdminClient();

  const { data: latest, error: latestError } = await admin
    .from("cases")
    .select("id")
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestError) {
    throw new Error(`Could not create case: ${latestError.message}`);
  }

  const { data, error } = await admin
    .from("cases")
    .insert({ ...fields, id: (latest?.id ?? 0) + 1 })
    .select(ADMIN_CASE_COLUMNS)
    .single();

  if (error) {
    throw new Error(`Could not create case: ${error.message}`);
  }

  return data;
}

export async function updateCase(caseId, fields) {
  const { data, error } = await createAdminClient()
    .from("cases")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", caseId)
    .select(ADMIN_CASE_COLUMNS)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not update case ${caseId}: ${error.message}`);
  }

  return data;
}

export async function deleteCase(caseId) {
  const { data, error } = await createAdminClient()
    .from("cases")
    .delete()
    .eq("id", caseId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Could not delete case ${caseId}: ${error.message}`);
  }

  return Boolean(data);
}
