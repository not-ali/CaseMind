"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

// Only same-origin paths are allowed so `next` cannot redirect off-site.
function safeRedirectPath(value) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  ) {
    return null;
  }

  return value;
}

export default function SigninForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to sign in.");
        return;
      }

      router.replace(safeRedirectPath(searchParams.get("next")) ?? "/cases?auth=login");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {searchParams.get("registered") === "1" && (
        <p role="status" className="notice-ok mt-6">
          Account created! Sign in with your new credentials.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-5">
        <div>
          <label htmlFor="username" className="label-mono mb-2 block">
            Username
          </label>
          <input
            id="username"
            autoComplete="username"
            required
            minLength={3}
            maxLength={20}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="field"
            placeholder="Enter your username"
          />
        </div>

        <div>
          <label htmlFor="password" className="label-mono mb-2 block">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
            placeholder="Enter your password"
          />
        </div>

        {error && (
          <p role="alert" className="notice-error">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn btn-crimson mt-2 w-full py-4 text-xl">
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-8 border-t border-line pt-6 text-sm text-muted">
        New to CaseMind?{" "}
        <Link
          href="/signup"
          className="font-medium text-foreground underline decoration-accent underline-offset-4 transition-colors duration-200 hover:text-accent"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
