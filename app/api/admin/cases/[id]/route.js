import { NextResponse } from "next/server";
import { requestHasAdminSession } from "@/lib/admin-session";
import {
  adminErrorResponse,
  adminUnauthorizedResponse,
  readJsonBody,
} from "@/lib/admin-api";
import { validateCasePayload } from "@/lib/case-validation";
import { deleteCase, updateCase } from "@/lib/cases-db";

function parseCaseId(value) {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
}

function caseNotFoundResponse() {
  return NextResponse.json({ error: "Case not found." }, { status: 404 });
}

export async function PUT(request, { params }) {
  if (!requestHasAdminSession(request)) {
    return adminUnauthorizedResponse();
  }

  const caseId = parseCaseId((await params).id);

  if (caseId === null) {
    return NextResponse.json({ error: "Invalid case id." }, { status: 400 });
  }

  try {
    const fields = validateCasePayload(await readJsonBody(request));
    const updated = await updateCase(caseId, fields);

    if (!updated) {
      return caseNotFoundResponse();
    }

    return NextResponse.json({ case: updated });
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function DELETE(request, { params }) {
  if (!requestHasAdminSession(request)) {
    return adminUnauthorizedResponse();
  }

  const caseId = parseCaseId((await params).id);

  if (caseId === null) {
    return NextResponse.json({ error: "Invalid case id." }, { status: 400 });
  }

  try {
    const deleted = await deleteCase(caseId);

    if (!deleted) {
      return caseNotFoundResponse();
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
