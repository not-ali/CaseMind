"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ADMIN_CONTROL_HIDDEN_KEY,
  ADMIN_SESSION_EVENT,
} from "@/components/admin/floating-admin-control";

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (submitting || !password) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Could not sign in.");
      }

      try {
        window.sessionStorage.removeItem(ADMIN_CONTROL_HIDDEN_KEY);
      } catch {
        // Ignore storage errors in restricted environments.
      }
      window.dispatchEvent(
        new CustomEvent(ADMIN_SESSION_EVENT, { detail: { authenticated: true } })
      );
      router.refresh();
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  }

  return (
    <section className="panel mx-auto max-w-md animate-dossier p-8">
      <p className="eyebrow">Bureau command /// Restricted</p>

      <h1 className="display mt-5 text-5xl">Sign in to manage cases</h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <div>
          <label htmlFor="admin-password" className="label-mono">
            Admin password
          </label>

          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            className="field mt-2"
          />
        </div>

        {error && (
          <p role="alert" className="notice-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !password}
          className="btn btn-crimson w-full py-3 text-lg"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </section>
  );
}
