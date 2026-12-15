import { NextResponse } from "next/server";
import {
  applyRefreshedAdminCookie,
  authenticateAdminRequest,
} from "@/lib/admin-session";
import {
  adminErrorResponse,
  adminUnauthorizedResponse,
  readJsonBody,
} from "@/lib/admin-api";
import {
  CaseValidationError,
  validateCasePayload,
} from "@/lib/case-validation";
import { createCase, listCasesForAdmin } from "@/lib/cases-db";

export async function GET(request) {
  const auth = authenticateAdminRequest(request);

  if (!auth.authorized) {
    return adminUnauthorizedResponse(request, auth.hadCookie);
  }

  try {
    const cases = await listCasesForAdmin();

    return applyRefreshedAdminCookie(
      NextResponse.json({ cases }),
      request,
      auth.session
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function POST(request) {
  const auth = authenticateAdminRequest(request);

  if (!auth.authorized) {
    return adminUnauthorizedResponse(request, auth.hadCookie);
  }

  try {
    const fields = validateCasePayload(await readJsonBody(request), {
      defaultStatus: "draft",
    });

    if (fields.status !== "draft") {
      throw new CaseValidationError("New cases must be created as drafts.");
    }

    const created = await createCase(fields);

    return applyRefreshedAdminCookie(
      NextResponse.json({ case: created }, { status: 201 }),
      request,
      auth.session
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}
