"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

export const ADMIN_CONTROL_HIDDEN_KEY = "casemind_admin_control_hidden";
export const ADMIN_SESSION_EVENT = "casemind-admin-session-changed";
const HIDDEN_EVENT = "casemind-admin-hidden-changed";

function readHiddenFlag() {
  try {
    return window.sessionStorage.getItem(ADMIN_CONTROL_HIDDEN_KEY) === "1";
  } catch {
    return false;
  }
}

function writeHiddenFlag(hidden) {
  try {
    if (hidden) {
      window.sessionStorage.setItem(ADMIN_CONTROL_HIDDEN_KEY, "1");
    } else {
      window.sessionStorage.removeItem(ADMIN_CONTROL_HIDDEN_KEY);
    }
    window.dispatchEvent(new Event(HIDDEN_EVENT));
  } catch {
    // Ignore storage access errors in restricted environments.
  }
}

function subscribeHidden(callback) {
  window.addEventListener(HIDDEN_EVENT, callback);
  return () => {
    window.removeEventListener(HIDDEN_EVENT, callback);
  };
}

function getHiddenServerSnapshot() {
  // Hide during SSR/hydration so a dismissed control never flashes on refresh.
  return true;
}

export function FloatingAdminControl({ initialAuthenticated = false }) {
  const pathname = usePathname();
  const router = useRouter();

  const hidden = useSyncExternalStore(
    subscribeHidden,
    readHiddenFlag,
    getHiddenServerSnapshot
  );
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    function handleSessionEvent(event) {
      const nextAuth = Boolean(event?.detail?.authenticated);
      writeHiddenFlag(false);
      setAuthenticated(nextAuth);
      setSigningOut(false);
    }

    window.addEventListener(ADMIN_SESSION_EVENT, handleSessionEvent);
    return () => {
      window.removeEventListener(ADMIN_SESSION_EVENT, handleSessionEvent);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function verifySession({ recordActivity = false } = {}) {
      try {
        const url = recordActivity
          ? "/api/admin/session?activity=1"
          : "/api/admin/session";
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) {
          return;
        }
        const data = await response.json();
        if (cancelled) {
          return;
        }

        const nextAuth = Boolean(data?.authenticated);
        setAuthenticated(nextAuth);
        if (!nextAuth) {
          writeHiddenFlag(false);
          if (pathname === "/admin") {
            router.refresh();
          }
        }
      } catch {
        // Ignore transient network failures during background checks.
      }
    }

    verifySession({ recordActivity: true });

    const handleFocus = () => {
      verifySession({ recordActivity: false });
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        verifySession({ recordActivity: false });
      }
    };

    const intervalId = setInterval(() => {
      verifySession({ recordActivity: false });
    }, 60_000);

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pathname, router]);

  function handleHide() {
    writeHiddenFlag(true);
  }

  async function handleSignOut() {
    if (signingOut) {
      return;
    }

    setSigningOut(true);

    try {
      await fetch("/api/admin/session", { method: "DELETE" });
    } finally {
      writeHiddenFlag(false);
      setAuthenticated(false);
      setSigningOut(false);
      window.dispatchEvent(
      new CustomEvent(ADMIN_SESSION_EVENT, { detail: { authenticated: false } })
      );
      router.replace("/admin");
      router.refresh();
    }
  }

  if (!authenticated || hidden) {
    return null;
  }

  return (
    <aside
      aria-label="Admin session control"
      data-admin-floating-control="true"
      className="fixed right-4 bottom-4 z-50 w-64 animate-dossier rounded-sm border border-accent/50 bg-surface/95 p-3.5 pt-4 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.92),0_0_0_1px_rgba(181,42,58,0.18)] backdrop-blur-md sm:right-6 sm:bottom-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-accent/85"
      />

      <button
        type="button"
        onClick={handleHide}
        aria-label="Hide admin control"
        title="Hide control (stay signed in)"
        data-admin-control-close="true"
        className="absolute top-1.5 left-1.5 flex size-6 cursor-pointer items-center justify-center rounded-sm border border-transparent text-muted transition-colors hover:border-line hover:bg-elevated hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          aria-hidden="true"
          className="size-3.5"
        >
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>

      <div className="pl-6">
        <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
          <span className="size-1.5 animate-blink rounded-full bg-accent" aria-hidden="true" />
          Admin active
        </p>
        <p className="mt-1 font-mono text-[11px] text-muted">
          Bureau session live
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        {pathname !== "/admin" && (
          <Link
            href="/admin"
            className="btn btn-ghost btn-sm flex-1 px-3 py-2 text-sm"
          >
            Dashboard
          </Link>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          data-admin-control-signout="true"
          className="btn btn-crimson btn-sm flex-1 px-3 py-2 text-sm"
        >
          {signingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>
    </aside>
  );
}
