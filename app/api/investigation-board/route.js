import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { loadCaseRecord } from "@/lib/cases-db";
import { sanitizeBoardState, saveActiveBoard } from "@/lib/investigation-board";

export const runtime = "nodejs";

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

    const body = await request.json();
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
    const variation = caseRecord?.variations?.[variationIndex];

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

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Investigation board save failed:", error.message);

    return NextResponse.json(
      { error: "Could not save the evidence board." },
      { status: 500 }
    );
  }
}
