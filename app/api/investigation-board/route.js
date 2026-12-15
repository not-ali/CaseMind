import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { loadCaseRecord } from "@/lib/cases-db";
import { sanitizeBoardState, saveActiveBoard } from "@/lib/investigation-board";
import { canPlayerAccessCase, LOCKED_CASE_MESSAGE } from "@/lib/progression";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in to load your investigation." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const caseId = Number(searchParams.get("caseId"));

    if (!Number.isInteger(caseId) || caseId < 1) {
      return NextResponse.json(
        { error: "Invalid case ID." },
        { status: 400 }
      );
    }

    const caseRecord = await loadCaseRecord(caseId);

    if (!caseRecord) {
      return NextResponse.json(
        { error: "Case not found." },
        { status: 404 }
      );
    }

    const hasAccess = await canPlayerAccessCase(supabase, user.id, caseRecord.id);

    if (!hasAccess) {
      return NextResponse.json(
        { error: LOCKED_CASE_MESSAGE },
        { status: 403 }
      );
    }

    const { data: active, error: readError } = await supabase
      .from("investigation_boards")
      .select("variation_index, discovered_ids, positions, connections, notes")
      .eq("user_id", user.id)
      .eq("case_id", caseId)
      .eq("status", "active")
      .maybeSingle();

    if (readError) {
      console.error("Investigation board load failed:", readError.message);

      return NextResponse.json(
        { error: "Could not load the evidence board." },
        { status: 500 }
      );
    }

    if (!active) {
      return NextResponse.json({ variationIndex: null, board: null });
    }

    const variation = caseRecord.variations?.[active.variation_index];
    const evidenceIds = (variation?.evidence ?? []).map((item) => item.id);
    const board = sanitizeBoardState(
      {
        discoveredIds: active.discovered_ids,
        positions: active.positions,
        connections: active.connections,
        notes: active.notes,
      },
      evidenceIds
    );

    return NextResponse.json({
      variationIndex: active.variation_index,
      board,
    });
  } catch (error) {
    console.error("Investigation board load failed:", error.message);

    return NextResponse.json(
      { error: "Could not load the evidence board." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in to save your investigation." },
        { status: 401 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid investigation data." },
        { status: 400 }
      );
    }

    const caseId = Number(body.caseId);
    const variationIndex = body.variationIndex;

    if (
      !Number.isInteger(caseId) ||
      caseId < 1 ||
      !Number.isInteger(variationIndex) ||
      variationIndex < 0
    ) {
      return NextResponse.json(
        { error: "Invalid investigation data." },
        { status: 400 }
      );
    }

    const caseRecord = await loadCaseRecord(caseId);

    if (!caseRecord) {
      return NextResponse.json(
        { error: "Invalid case information." },
        { status: 400 }
      );
    }

    const hasAccess = await canPlayerAccessCase(supabase, user.id, caseRecord.id);

    if (!hasAccess) {
      return NextResponse.json(
        { error: LOCKED_CASE_MESSAGE },
        { status: 403 }
      );
    }

    const variation = caseRecord.variations?.[variationIndex];

    if (!variation) {
      return NextResponse.json(
        { error: "Invalid case information." },
        { status: 400 }
      );
    }

    const state = sanitizeBoardState(
      body,
      (variation.evidence ?? []).map((item) => item.id)
    );

    if (!state) {
      return NextResponse.json(
        { error: "Invalid evidence board data." },
        { status: 400 }
      );
    }

    const saved = await saveActiveBoard(
      supabase,
      user.id,
      caseId,
      variationIndex,
      state
    );

    if (!saved) {
      return NextResponse.json(
        { error: "This investigation is no longer active." },
        { status: 409 }
      );
    }

    return NextResponse.json({ ok: true, board: state });
  } catch (error) {
    console.error("Investigation board save failed:", error.message);

    return NextResponse.json(
      { error: "Could not save the evidence board." },
      { status: 500 }
    );
  }
}
