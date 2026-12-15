import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { loadCaseRecord } from "@/lib/cases-db";
import { completeActiveBoard } from "@/lib/investigation-board";
import { canPlayerAccessCase, LOCKED_CASE_MESSAGE } from "@/lib/progression";

export const runtime = "nodejs";

async function hasUnrevealedWrongAccusation(supabase, userId, caseId, variationIndex) {
  const { data, error } = await supabase
    .from("player_progress")
    .select("outcome")
    .eq("user_id", userId)
    .eq("case_id", caseId)
    .eq("variation_index", variationIndex)
    .in("outcome", ["wrong", "revealed"]);

  if (error) {
    throw error;
  }

  const wrongCount = data.filter((row) => row.outcome === "wrong").length;
  const revealedCount = data.length - wrongCount;

  return wrongCount > revealedCount;
}

export async function POST(request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in to save progress." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const caseId = Number(body.caseId);
    const variationIndex = body.variationIndex;
    const elapsedSeconds = body.elapsedSeconds;
    const isReveal = body.reveal === true;
    const suspectId = typeof body.suspectId === "string" ? body.suspectId : null;

    if (
      !Number.isInteger(caseId) ||
      caseId < 1 ||
      !Number.isInteger(variationIndex) ||
      variationIndex < 0 ||
      !Number.isInteger(elapsedSeconds) ||
      elapsedSeconds < 0 ||
      elapsedSeconds > 86400 ||
      isReveal === (suspectId !== null)
    ) {
      return NextResponse.json(
        { error: "Invalid progress data." },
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

    let outcome;

    if (isReveal) {
      const canReveal = await hasUnrevealedWrongAccusation(
        supabase,
        user.id,
        caseId,
        variationIndex
      );

      if (!canReveal) {
        return NextResponse.json(
          { error: "Make an accusation before revealing the culprit." },
          { status: 409 }
        );
      }

      outcome = "revealed";
    } else {
      if (!caseRecord.suspects.some((suspect) => suspect.id === suspectId)) {
        return NextResponse.json(
          { error: "Choose a suspect to accuse." },
          { status: 400 }
        );
      }

      outcome = suspectId === variation.culprit ? "correct" : "wrong";
    }

    const { error } = await supabase.from("player_progress").insert({
      user_id: user.id,
      case_id: caseId,
      variation_index: variationIndex,
      outcome,
      elapsed_seconds: elapsedSeconds,
      status: "completed",
    });

    if (error) {
      console.error("Progress save failed:", error.message);

      return NextResponse.json(
        { error: "Could not save investigation progress." },
        { status: 500 }
      );
    }

    if (outcome === "wrong") {
      return NextResponse.json({ outcome }, { status: 201 });
    }

    await completeActiveBoard(supabase, user.id, caseId, variationIndex);

    const culprit = caseRecord.suspects.find(
      (suspect) => suspect.id === variation.culprit
    );

    return NextResponse.json(
      { outcome, culprit, solution: variation.solution },
      { status: 201 }
    );
  } catch (error) {
    console.error("Progress API failed:", error.message);

    return NextResponse.json(
      { error: "Something went wrong while saving progress." },
      { status: 500 }
    );
  }
}
