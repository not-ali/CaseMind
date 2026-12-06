import { NextResponse } from "next/server";
import { CaseValidationError } from "@/lib/case-validation";

export function adminUnauthorizedResponse() {
  return NextResponse.json(
    { error: "Your admin session has ended. Sign in again." },
    { status: 401 }
  );
}

export async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    throw new CaseValidationError("Request body must be valid JSON.");
  }
}

export function adminErrorResponse(error) {
  if (error instanceof CaseValidationError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  console.error("Admin case request failed:", error?.message);

  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 }
  );
}
