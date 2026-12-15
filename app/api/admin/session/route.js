import { NextResponse } from "next/server";
import {
  ADMIN_INACTIVITY_TIMEOUT_MS,
  applyRefreshedAdminCookie,
  authenticateAdminRequest,
  checkAdminLoginRateLimit,
  clearAdminCookieOnResponse,
  clearFailedAdminLogins,
  endAdminSession,
  getClientIp,
  isAdminConfigured,
  isAdminPassword,
  recordFailedAdminLogin,
  startAdminSession,
} from "@/lib/admin-session";
import { readJsonBody } from "@/lib/admin-api";

function rateLimitedResponse(retryAfterSeconds) {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));

  return NextResponse.json(
    {
      error: `Too many failed sign-in attempts. Try again in ${minutes} ${
        minutes === 1 ? "minute" : "minutes"
      }.`,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function GET(request) {
  const auth = authenticateAdminRequest(request);

  if (!auth.authorized) {
    const response = NextResponse.json(
      { authenticated: false },
      { headers: { "Cache-Control": "no-store" } }
    );

    if (auth.hadCookie) {
      clearAdminCookieOnResponse(response, request);
    }

    return response;
  }

  const now = Date.now();
  const isActivity = request.nextUrl.searchParams.get("activity") === "1";
  const expiresAt = (isActivity ? now : auth.session.lastActive) + ADMIN_INACTIVITY_TIMEOUT_MS;

  const response = NextResponse.json(
    { authenticated: true, expiresAt },
    { headers: { "Cache-Control": "no-store" } }
  );

  if (isActivity) {
    applyRefreshedAdminCookie(response, request, auth.session, now);
  }

  return response;
}

export async function POST(request) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin access is not configured for this project." },
      { status: 503 }
    );
  }

  const clientIp = getClientIp(request);
  const limit = checkAdminLoginRateLimit(clientIp);

  if (limit.blocked) {
    return rateLimitedResponse(limit.retryAfterSeconds);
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
    const failure = recordFailedAdminLogin(clientIp);

    if (failure.blocked) {
      return rateLimitedResponse(failure.retryAfterSeconds);
    }

    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  clearFailedAdminLogins(clientIp);
  await startAdminSession();

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE() {
  await endAdminSession();

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
