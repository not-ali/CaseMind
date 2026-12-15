import { createClient } from "@/utils/supabase/server";
import {
  buildInvestigation,
  loadCaseRecord,
  pickVariationIndex,
} from "@/lib/cases-db";
import { canPlayerAccessCase, isOriginalCase } from "@/lib/progression";

const MAX_CONNECTIONS = 200;
const MAX_NOTES = 100;
const MAX_NOTE_TEXT = 2000;
const MAX_NOTE_ID_LENGTH = 80;
const BOUNDS = { minX: 12, maxX: 88, minY: 18, maxY: 84 };
const VALID_CARD_SIZES = new Set(["compact", "standard", "wide"]);
const BOARD_COLUMNS =
  "id, variation_index, discovered_ids, positions, connections, notes";
const EMPTY_BOARD = {
  discoveredIds: [],
  positions: {},
  connections: [],
  notes: [],
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function isBoardId(value) {
  return typeof value === "string" || typeof value === "number";
}

function sanitizeIsoTimestamp(value, fallback) {
  if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
    return new Date(value).toISOString();
  }

  return fallback;
}

function sanitizeNotes(rawNotes) {
  if (!Array.isArray(rawNotes)) {
    return [];
  }

  const notes = [];
  const seenIds = new Set();
  const fallbackNow = new Date().toISOString();

  for (let index = 0; index < rawNotes.length; index += 1) {
    if (notes.length >= MAX_NOTES) {
      break;
    }

    const item = rawNotes[index];

    if (typeof item === "string") {
      const text = item.slice(0, MAX_NOTE_TEXT);

      if (!text.trim()) {
        continue;
      }

      const id = `legacy-note-${index}`;

      if (!seenIds.has(id)) {
        seenIds.add(id);
        notes.push({
          id,
          text,
          createdAt: fallbackNow,
          updatedAt: fallbackNow,
        });
      }

      continue;
    }

    if (!item || typeof item !== "object") {
      continue;
    }

    const rawId = typeof item.id === "string" ? item.id.trim() : "";
    const id = rawId.slice(0, MAX_NOTE_ID_LENGTH);

    if (!id || seenIds.has(id)) {
      continue;
    }

    if (typeof item.text !== "string") {
      continue;
    }

    const text = item.text.slice(0, MAX_NOTE_TEXT);

    if (!text.trim()) {
      continue;
    }

    const createdAt = sanitizeIsoTimestamp(item.createdAt, fallbackNow);
    const updatedAt = sanitizeIsoTimestamp(item.updatedAt, createdAt);

    seenIds.add(id);
    notes.push({ id, text, createdAt, updatedAt });
  }

  return notes;
}

function toBoardInput(row) {
  return row
    ? {
        discoveredIds: row.discovered_ids,
        positions: row.positions,
        connections: row.connections,
        notes: row.notes,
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
      const sanitizedPoint = {
        x: clamp(point.x, BOUNDS.minX, BOUNDS.maxX),
        y: clamp(point.y, BOUNDS.minY, BOUNDS.maxY),
      };

      if (typeof point.size === "string" && VALID_CARD_SIZES.has(point.size)) {
        sanitizedPoint.size = point.size;
      }

      if (typeof point.expanded === "boolean") {
        sanitizedPoint.expanded = point.expanded;
      }

      positions[id] = sanitizedPoint;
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

  const notes = sanitizeNotes(input.notes);

  return { discoveredIds, positions, connections, notes };
}

// Returns the player's active board for this case. A restart (previousIndex
// set) closes the old board and starts a new variation. Otherwise the saved
// variation is resumed so a refresh keeps the same evidence, connections, and notes.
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
      notes: state.notes,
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

  if (!isOriginalCase(record.id)) {
    const hasAccess = await canPlayerAccessCase(supabase, user?.id, record.id);

    if (!hasAccess) {
      return {
        locked: true,
        caseData: {
          id: record.id,
          title: record.title,
        },
      };
    }
  }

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
