"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Case Files", href: "/cases" },
  { label: "High Scores", href: "/highscores" },
  { label: "Admin", href: "/admin" },
];

function isActive(pathname, href) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let inFlight = false;
    let activeController = null;
    let activeTimeoutId = null;

    async function loadUser() {
      if (cancelled || inFlight) {
        return;
      }

      inFlight = true;
      const controller = new AbortController();
      activeController = controller;
      let timedOut = false;

      const fetchPromise = fetch("/api/auth/me", {
        cache: "no-store",
        signal: controller.signal,
      });
      // Prevent unhandled rejection if the fetch settles after the timeout wins the race.
      fetchPromise.catch(() => {});

      const timeoutPromise = new Promise((_, reject) => {
        activeTimeoutId = setTimeout(() => {
          timedOut = true;
          controller.abort();
          reject(new Error("Navbar session check timed out"));
        }, 4000);
      });

      try {
        const response = await Promise.race([fetchPromise, timeoutPromise]);

        if (!response.ok) {
          throw new Error("Could not load session");
        }

        const result = await response.json();
        if (!cancelled) {
          setUser(result.user ?? null);
        }
      } catch (error) {
        if (!timedOut && error?.name !== "AbortError") {
          console.error("Navbar session check failed:", error);
          if (!cancelled) {
            setUser(null);
          }
        }
      } finally {
        if (activeTimeoutId !== null) {
          clearTimeout(activeTimeoutId);
          activeTimeoutId = null;
        }
        if (activeController === controller) {
          activeController = null;
        }
        inFlight = false;
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        loadUser();
      }
    }

    function handleFocus() {
      loadUser();
    }

    loadUser();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      cancelled = true;
      if (activeTimeoutId !== null) {
        clearTimeout(activeTimeoutId);
        activeTimeoutId = null;
      }
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setUser(null);
      setMenuOpen(false);
      router.replace("/signin");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Could not log out. Please try again.");
      setLoggingOut(false);
    }
  }

  const closeMenu = () => setMenuOpen(false);

  const accountControls = loading ? (
    <span className="label-mono px-2 py-2" aria-live="polite">
      Verifying<span className="animate-blink">...</span>
    </span>
  ) : user ? (
    <>
      <span className="max-w-40 truncate font-mono text-xs text-muted">
        <span className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle" aria-hidden="true" />
        {user.username ? `@${user.username}` : "Detective"}
      </span>

      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="btn btn-ghost btn-sm"
      >
        {loggingOut ? "Logging out..." : "Log Out"}
      </button>
    </>
  ) : (
    <Link href="/signin" onClick={closeMenu} className="btn btn-ghost btn-sm">
      Sign In
      <span aria-hidden="true">{"->"}</span>
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background/90 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-6 px-5 md:px-8"
      >
        <Link href="/" onClick={closeMenu} className="group flex shrink-0 flex-col">
          <span className="font-display text-3xl leading-none tracking-wide">
            CASE<span className="text-accent transition-colors group-hover:text-foreground">MIND</span>
          </span>
          <span className="font-mono text-[9px] tracking-[0.3em] text-muted uppercase">
            Every clue matters
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active = isActive(pathname, link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`block px-3 py-2 font-mono text-xs tracking-[0.15em] uppercase transition-colors ${
                    active ? "text-foreground" : "text-muted hover:text-foreground"
                  }`}
                >
                  <span className={active ? "text-accent" : "text-line"}>[ </span>
                  {link.label}
                  <span className={active ? "text-accent" : "text-line"}> ]</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-4 md:flex">{accountControls}</div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="flex size-11 flex-col items-center justify-center gap-1.5 rounded-sm border border-line md:hidden"
        >
          <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
          <span
            className={`block h-px w-5 bg-foreground transition-transform ${menuOpen ? "translate-y-[3.5px] rotate-45" : ""}`}
          />
          <span
            className={`block h-px w-5 bg-foreground transition-transform ${menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""}`}
          />
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="animate-fade-in border-t border-line bg-background md:hidden">
          <ul className="flex flex-col px-5 py-3">
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href);

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between border-b border-line py-4 font-display text-2xl tracking-wide ${
                      active ? "text-foreground" : "text-muted"
                    }`}
                  >
                    {link.label}
                    {active && <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center justify-between gap-4 px-5 pb-5">{accountControls}</div>
        </div>
      )}
    </header>
  );
}
