import { createClient } from "@/utils/supabase/server";
import {
  buildInvestigation,
  loadCaseRecord,
  pickVariationIndex,
} from "@/lib/cases-db";

const MAX_CONNECTIONS = 200;
const BOUNDS = { minX: 12, maxX: 88, minY: 18, maxY: 84 };
const BOARD_COLUMNS = "id, variation_index, discovered_ids, positions, connections";
const EMPTY_BOARD = { discoveredIds: [], positions: {}, connections: [] };

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function isBoardId(value) {
  return typeof value === "string" || typeof value === "number";
}

function toBoardInput(row) {
  return row
    ? {
        discoveredIds: row.discovered_ids,
        positions: row.positions,
        connections: row.connections,
      }
    : null;
}

// Keeps only evidence that exists in the current variation, so a stale or
// edited board cannot reference cards the player never had.
export function sanitizeBoardState(input, evidenceIds) {
  if (!input || typeof input !== "object") {
    return null;
  }

  const allowedIds = new Set(evidenceIds);
  const discoveredIds = [
    ...new Set(Array.isArray(input.discoveredIds) ? input.discoveredIds : []),
  ].filter((id) => isBoardId(id) && allowedIds.has(id));
  const discovered = new Set(discoveredIds);

  const positions = {};

  for (const id of discoveredIds) {
    const point = input.positions?.[id];

    if (point && Number.isFinite(point.x) && Number.isFinite(point.y)) {
      positions[id] = {
        x: clamp(point.x, BOUNDS.minX, BOUNDS.maxX),
        y: clamp(point.y, BOUNDS.minY, BOUNDS.maxY),
      };
    }
  }

  const connections = [];
  const seen = new Set();

  for (const link of Array.isArray(input.connections) ? input.connections : []) {
    if (connections.length >= MAX_CONNECTIONS) {
      break;
    }

    if (
      !link ||
      link.from === link.to ||
      !discovered.has(link.from) ||
      !discovered.has(link.to)
    ) {
      continue;
    }

    const key = [String(link.from), String(link.to)].sort().join("|");

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    connections.push({ from: link.from, to: link.to });
  }

  return { discoveredIds, positions, connections };
}

// Returns the player's active board for this case. A restart (previousIndex
// set) closes the old board and starts a new variation. Otherwise the saved
// variation is resumed so a refresh keeps the same evidence and connections.
export async function resolveActiveBoard(
  supabase,
  userId,
  caseId,
  previousIndex,
  variationCount
) {
  const { data: active, error: readError } = await supabase
    .from("investigation_boards")
    .select(BOARD_COLUMNS)
    .eq("user_id", userId)
    .eq("case_id", caseId)
    .eq("status", "active")
    .maybeSingle();

  if (readError) {
    throw new Error(`Could not load investigation board: ${readError.message}`);
  }

  const isRestart = previousIndex !== null;

  if (active && !isRestart && active.variation_index < variationCount) {
    return active;
  }

  if (active) {
    const { error: abandonError } = await supabase
      .from("investigation_boards")
      .update({ status: "abandoned", updated_at: new Date().toISOString() })
      .eq("id", active.id);

    if (abandonError) {
      throw new Error(`Could not close investigation board: ${abandonError.message}`);
    }
  }

  const variationIndex = pickVariationIndex(
    variationCount,
    isRestart ? previousIndex : null
  );

  const { data: created, error: insertError } = await supabase
    .from("investigation_boards")
    .insert({ user_id: userId, case_id: caseId, variation_index: variationIndex })
    .select(BOARD_COLUMNS)
    .single();

  if (insertError) {
    throw new Error(`Could not start investigation: ${insertError.message}`);
  }

  return created;
}

export async function saveActiveBoard(supabase, userId, caseId, variationIndex, state) {
  const { data, error } = await supabase
    .from("investigation_boards")
    .update({
      discovered_ids: state.discoveredIds,
      positions: state.positions,
      connections: state.connections,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("case_id", caseId)
    .eq("variation_index", variationIndex)
    .eq("status", "active")
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Could not save evidence board: ${error.message}`);
  }

  return Boolean(data);
}

export async function completeActiveBoard(supabase, userId, caseId, variationIndex) {
  const { error } = await supabase
    .from("investigation_boards")
    .update({ status: "completed", updated_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("case_id", caseId)
    .eq("variation_index", variationIndex)
    .eq("status", "active");

  if (error) {
    console.error("Could not complete investigation board:", error.message);
  }
}

export async function loadPlayerInvestigation(caseId, previousIndex = null) {
  const record = await loadCaseRecord(caseId);

  if (!record || !record.variations?.length) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const variationCount = record.variations.length;

  let savedBoard = null;
  let variationIndex;

  if (user) {
    savedBoard = await resolveActiveBoard(
      supabase,
      user.id,
      caseId,
      previousIndex,
      variationCount
    );
    variationIndex = savedBoard.variation_index;
  } else {
    variationIndex = pickVariationIndex(variationCount, previousIndex);
  }

  const investigation = buildInvestigation(record, variationIndex);
  const evidenceIds = investigation.variation.evidence.map((item) => item.id);
  const board =
    sanitizeBoardState(toBoardInput(savedBoard), evidenceIds) ?? EMPTY_BOARD;

  return { ...investigation, board };
}
