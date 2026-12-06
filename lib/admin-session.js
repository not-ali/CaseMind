import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "casemind_admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function configuredPassword() {
  return process.env.ADMIN_DASHBOARD_PASSWORD || null;
}

export function isAdminConfigured() {
  return configuredPassword() !== null;
}

function sha256(value) {
  return createHash("sha256").update(value).digest();
}

// The session token is derived from the configured password, so rotating the
// password invalidates every existing admin session.
function sessionTokenFor(password) {
  return createHmac("sha256", password)
    .update("casemind-admin-session")
    .digest("hex");
}

export function isAdminPassword(candidate) {
  const password = configuredPassword();

  if (!password || typeof candidate !== "string") {
    return false;
  }

  return timingSafeEqual(sha256(candidate), sha256(password));
}

export function isAdminSessionToken(token) {
  const password = configuredPassword();

  if (!password || typeof token !== "string") {
    return false;
  }

  const expected = Buffer.from(sessionTokenFor(password));
  const actual = Buffer.from(token);

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function requestHasAdminSession(request) {
  return isAdminSessionToken(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function hasAdminSession() {
  const cookieStore = await cookies();

  return isAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function startAdminSession() {
  const password = configuredPassword();

  if (!password) {
    throw new Error("ADMIN_DASHBOARD_PASSWORD is not configured.");
  }

  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE, sessionTokenFor(password), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function endAdminSession() {
  const cookieStore = await cookies();

  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
