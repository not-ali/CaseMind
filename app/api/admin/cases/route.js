import { NextResponse } from "next/server";
import { requestHasAdminSession } from "@/lib/admin-session";
import {
  adminErrorResponse,
  adminUnauthorizedResponse,
  readJsonBody,
} from "@/lib/admin-api";
import { validateCasePayload } from "@/lib/case-validation";
import { createCase, listCasesForAdmin } from "@/lib/cases-db";

export async function GET(request) {
  if (!requestHasAdminSession(request)) {
    return adminUnauthorizedResponse();
  }

  try {
    const cases = await listCasesForAdmin();

    return NextResponse.json({ cases });
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function POST(request) {
  if (!requestHasAdminSession(request)) {
    return adminUnauthorizedResponse();
  }

  try {
    const fields = validateCasePayload(await readJsonBody(request));
    const created = await createCase(fields);

    return NextResponse.json({ case: created }, { status: 201 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
