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
  assertValidStatusTransition,
  validateCasePayload,
  validateStatusPatchPayload,
} from "@/lib/case-validation";
import {
  deleteCase,
  getCaseForAdmin,
  updateCase,
  updateCaseStatus,
} from "@/lib/cases-db";

function parseCaseId(value) {
  const id = Number(value);

  return Number.isInteger(id) && id > 0 ? id : null;
}

function caseNotFoundResponse() {
  return NextResponse.json({ error: "Case not found." }, { status: 404 });
}

export async function PUT(request, { params }) {
  const auth = authenticateAdminRequest(request);

  if (!auth.authorized) {
    return adminUnauthorizedResponse(request, auth.hadCookie);
  }

  const caseId = parseCaseId((await params).id);

  if (caseId === null) {
    return NextResponse.json({ error: "Invalid case id." }, { status: 400 });
  }

  try {
    const existing = await getCaseForAdmin(caseId);

    if (!existing) {
      return caseNotFoundResponse();
    }

    const body = await readJsonBody(request);
    const fields = validateCasePayload(body, {
      defaultStatus: existing.status,
    });

    assertValidStatusTransition(existing.status, fields.status);

    const updated = await updateCase(caseId, fields);

    if (!updated) {
      return caseNotFoundResponse();
    }

    return applyRefreshedAdminCookie(
      NextResponse.json({ case: updated }),
      request,
      auth.session
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function PATCH(request, { params }) {
  const auth = authenticateAdminRequest(request);

  if (!auth.authorized) {
    return adminUnauthorizedResponse(request, auth.hadCookie);
  }

  const caseId = parseCaseId((await params).id);

  if (caseId === null) {
    return NextResponse.json({ error: "Invalid case id." }, { status: 400 });
  }

  try {
    const existing = await getCaseForAdmin(caseId);

    if (!existing) {
      return caseNotFoundResponse();
    }

    const nextStatus = validateStatusPatchPayload(await readJsonBody(request));
    assertValidStatusTransition(existing.status, nextStatus);

    const updated = await updateCaseStatus(caseId, nextStatus);

    if (!updated) {
      return caseNotFoundResponse();
    }

    return applyRefreshedAdminCookie(
      NextResponse.json({ case: updated }),
      request,
      auth.session
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function DELETE(request, { params }) {
  const auth = authenticateAdminRequest(request);

  if (!auth.authorized) {
    return adminUnauthorizedResponse(request, auth.hadCookie);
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

    return applyRefreshedAdminCookie(
      NextResponse.json({ deleted: true }),
      request,
      auth.session
    );
  } catch (error) {
    return adminErrorResponse(error);
  }
}
