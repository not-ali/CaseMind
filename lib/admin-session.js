import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import {
  applyIframeCookieOptions,
  isHttpsRequest,
} from "@/utils/supabase/cookie-options";

export const ADMIN_SESSION_COOKIE = "casemind_admin";
export const ADMIN_INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;
export const ADMIN_LOGIN_MAX_FAILURES = 5;
export const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const ADMIN_LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

const TOKEN_PREFIX = "casemind-admin-session:v2:";
const MAX_CLOCK_SKEW_MS = 60 * 1000;
const MAX_TRACKED_ENTRIES = 5000;

function getRevokedSessionStore() {
  if (!globalThis.__casemindRevokedAdminSessions) {
    globalThis.__casemindRevokedAdminSessions = new Map();
  }

  return globalThis.__casemindRevokedAdminSessions;
}

function getLoginAttemptStore() {
  if (!globalThis.__casemindAdminLoginAttempts) {
    globalThis.__casemindAdminLoginAttempts = new Map();
  }

  return globalThis.__casemindAdminLoginAttempts;
}

function pruneRevokedSessions(now) {
  const store = getRevokedSessionStore();

  for (const [sid, expiresAt] of store.entries()) {
    if (expiresAt <= now) {
      store.delete(sid);
    }
  }
}

function pruneLoginAttempts(now) {
  const store = getLoginAttemptStore();

  for (const [key, entry] of store.entries()) {
    const expiredBlock = entry.blockedUntil > 0 && entry.blockedUntil <= now;
    const expiredWindow =
      entry.blockedUntil === 0 && now - entry.windowStart > ADMIN_LOGIN_WINDOW_MS;

    if (expiredBlock || expiredWindow) {
      store.delete(key);
    }
  }
}

function configuredPassword() {
  return process.env.ADMIN_DASHBOARD_PASSWORD || null;
}

export function isAdminConfigured() {
  return configuredPassword() !== null;
}

function sha256(value) {
  return createHash("sha256").update(value).digest();
}

function signPayload(password, payloadB64) {
  return createHmac("sha256", password)
    .update(`${TOKEN_PREFIX}${payloadB64}`)
    .digest("hex");
}

export function createAdminSessionToken({
  sid = randomBytes(16).toString("hex"),
  iat = Date.now(),
  lastActive = iat,
} = {}) {
  const password = configuredPassword();

  if (!password) {
    throw new Error("ADMIN_DASHBOARD_PASSWORD is not configured.");
  }

  const payload = JSON.stringify({ sid, iat, lastActive });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const signature = signPayload(password, payloadB64);

  return `${payloadB64}.${signature}`;
}

export function verifyAdminSessionToken(token, now = Date.now()) {
  const password = configuredPassword();

  if (!password || typeof token !== "string") {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  const [payloadB64, providedHex] = parts;
  const expectedHex = signPayload(password, payloadB64);

  const expected = Buffer.from(expectedHex, "utf8");
  const actual = Buffer.from(providedHex, "utf8");

  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }

  let parsed;
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (
    !parsed ||
    typeof parsed.sid !== "string" ||
    !/^[a-f0-9]{32}$/.test(parsed.sid) ||
    !Number.isFinite(parsed.iat) ||
    !Number.isFinite(parsed.lastActive) ||
    parsed.lastActive < parsed.iat ||
    parsed.lastActive > now + MAX_CLOCK_SKEW_MS
  ) {
    return null;
  }

  pruneRevokedSessions(now);
  const revokedStore = getRevokedSessionStore();
  if (revokedStore.has(parsed.sid)) {
    return null;
  }

  if (now - parsed.lastActive > ADMIN_INACTIVITY_TIMEOUT_MS) {
    return null;
  }

  return {
    sid: parsed.sid,
    iat: parsed.iat,
    lastActive: parsed.lastActive,
  };
}

export function revokeAdminSessionToken(token, now = Date.now()) {
  if (typeof token !== "string") {
    return;
  }

  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0]) {
    return;
  }

  const password = configuredPassword();
  if (!password) {
    return;
  }

  const expectedHex = signPayload(password, parts[0]);
  const expected = Buffer.from(expectedHex, "utf8");
  const actual = Buffer.from(parts[1] ?? "", "utf8");

  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return;
  }

  try {
    const parsed = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    if (parsed && typeof parsed.sid === "string" && /^[a-f0-9]{32}$/.test(parsed.sid)) {
      pruneRevokedSessions(now);
      const store = getRevokedSessionStore();
      if (store.size >= MAX_TRACKED_ENTRIES) {
        const oldestKey = store.keys().next().value;
        if (oldestKey) {
          store.delete(oldestKey);
        }
      }
      store.set(parsed.sid, now + ADMIN_INACTIVITY_TIMEOUT_MS);
    }
  } catch {
    // Ignore malformed payload on revocation.
  }
}

export function isAdminPassword(candidate) {
  const password = configuredPassword();

  if (!password || typeof candidate !== "string") {
    return false;
  }

  return timingSafeEqual(sha256(candidate), sha256(password));
}

export function isAdminSessionToken(token, now = Date.now()) {
  return verifyAdminSessionToken(token, now) !== null;
}

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

export function checkAdminLoginRateLimit(ip, now = Date.now()) {
  pruneLoginAttempts(now);
  const store = getLoginAttemptStore();
  const entry = store.get(ip);

  if (!entry || entry.blockedUntil <= now) {
    return { blocked: false, retryAfterSeconds: 0 };
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((entry.blockedUntil - now) / 1000)
  );

  return { blocked: true, retryAfterSeconds };
}

export function recordFailedAdminLogin(ip, now = Date.now()) {
  pruneLoginAttempts(now);
  const store = getLoginAttemptStore();
  const existing = store.get(ip);

  if (existing && existing.blockedUntil > now) {
    return {
      blocked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.blockedUntil - now) / 1000)),
    };
  }

  let count = 1;
  let windowStart = now;

  if (existing && now - existing.windowStart <= ADMIN_LOGIN_WINDOW_MS) {
    count = existing.count + 1;
    windowStart = existing.windowStart;
  }

  const blocked = count >= ADMIN_LOGIN_MAX_FAILURES;
  const blockedUntil = blocked ? now + ADMIN_LOGIN_LOCKOUT_MS : 0;

  if (store.size >= MAX_TRACKED_ENTRIES && !store.has(ip)) {
    const oldestKey = store.keys().next().value;
    if (oldestKey) {
      store.delete(oldestKey);
    }
  }

  store.set(ip, { count, windowStart, blockedUntil });

  return {
    blocked,
    retryAfterSeconds: blocked ? Math.ceil(ADMIN_LOGIN_LOCKOUT_MS / 1000) : 0,
  };
}

export function clearFailedAdminLogins(ip) {
  getLoginAttemptStore().delete(ip);
}

function resolveIsHttps(headerStore, request = null) {
  return (
    isHttpsRequest(headerStore) ||
    request?.nextUrl?.protocol === "https:" ||
    false
  );
}

function isLocalHttpHost(headerStore) {
  const host = headerStore?.get("host") || "";
  return host.startsWith("localhost") || host.startsWith("127.0.0.1");
}

function resolveSecureFlag(headerStore, isHttps) {
  if (isHttps) {
    return true;
  }
  return process.env.NODE_ENV === "production" && !isLocalHttpHost(headerStore);
}

function buildSessionCookieOptions(isHttps, secure) {
  // Browser-session cookie only: intentionally omit Max-Age and Expires so the
  // cookie does not persist across closed browser sessions.
  return applyIframeCookieOptions(
    {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
    },
    isHttps
  );
}

function buildClearedCookieOptions(isHttps, secure) {
  return applyIframeCookieOptions(
    {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    },
    isHttps
  );
}

export function authenticateAdminRequest(request, now = Date.now()) {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const session = verifyAdminSessionToken(token, now);

  return {
    authorized: session !== null,
    session,
    hadCookie: typeof token === "string" && token.length > 0,
  };
}

export function applyRefreshedAdminCookie(response, request, session, now = Date.now()) {
  if (!session) {
    return response;
  }

  const token = createAdminSessionToken({
    sid: session.sid,
    iat: session.iat,
    lastActive: now,
  });
  const isHttps = resolveIsHttps(request.headers, request);
  const secure = resolveSecureFlag(request.headers, isHttps);

  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    token,
    buildSessionCookieOptions(isHttps, secure)
  );

  return response;
}

export function clearAdminCookieOnResponse(response, request) {
  const isHttps = resolveIsHttps(request.headers, request);
  const secure = resolveSecureFlag(request.headers, isHttps);

  response.cookies.set(
    ADMIN_SESSION_COOKIE,
    "",
    buildClearedCookieOptions(isHttps, secure)
  );

  return response;
}

export function requestHasAdminSession(request) {
  return authenticateAdminRequest(request).authorized;
}

export async function hasAdminSession() {
  const cookieStore = await cookies();

  return verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value) !== null;
}

export async function startAdminSession() {
  const token = createAdminSessionToken();
  const cookieStore = await cookies();
  const headerStore = await headers();
  const isHttps = resolveIsHttps(headerStore);
  const secure = resolveSecureFlag(headerStore, isHttps);

  cookieStore.set(
    ADMIN_SESSION_COOKIE,
    token,
    buildSessionCookieOptions(isHttps, secure)
  );
}

export async function endAdminSession() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const isHttps = resolveIsHttps(headerStore);
  const secure = resolveSecureFlag(headerStore, isHttps);
  const currentToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (currentToken) {
    revokeAdminSessionToken(currentToken);
  }

  cookieStore.set(
    ADMIN_SESSION_COOKIE,
    "",
    buildClearedCookieOptions(isHttps, secure)
  );
}
