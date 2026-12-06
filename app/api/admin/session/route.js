import { NextResponse } from "next/server";
import {
  endAdminSession,
  isAdminConfigured,
  isAdminPassword,
  startAdminSession,
} from "@/lib/admin-session";
import { readJsonBody } from "@/lib/admin-api";

export async function POST(request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin access is not configured for this project." },
      { status: 503 }
    );
  }

  let body;

  try {
    body = await readJsonBody(request);
  } catch {
    return NextResponse.json(
      { error: "Enter the admin password." },
      { status: 400 }
    );
  }

  if (!isAdminPassword(body?.password)) {
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  await startAdminSession();

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await endAdminSession();

  return NextResponse.json({ ok: true });
}
