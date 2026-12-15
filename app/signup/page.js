"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Registration failed.");
        return;
      }

      // Sign in separately until registration creates a session.
      const loginResponse = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (loginResponse.ok) {
        router.push("/cases?auth=registered");
        router.refresh();
      } else {
        router.push("/signin?registered=1");
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="New recruit /// Registration"
      title="Join the bureau"
      subtitle="Create your account. Your investigations begin here."
    >
      <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-5">
        <div>
          <label htmlFor="name" className="label-mono mb-2 block">
            Name
          </label>
          <input
            id="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field"
            placeholder="Your name"
          />
        </div>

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
            pattern="[A-Za-z0-9_]+"
            aria-describedby="username-hint"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="field"
            placeholder="Choose a username"
          />
          <p id="username-hint" className="mt-2 font-mono text-[11px] text-muted">
            3-20 letters, numbers, or underscores.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label-mono mb-2 block">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
              placeholder="8+ characters"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="label-mono mb-2 block">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="field"
              placeholder="Repeat password"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="notice-error">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} className="btn btn-crimson mt-2 w-full py-4 text-xl">
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-8 border-t border-line pt-6 text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/signin"
          className="font-medium text-foreground underline decoration-accent underline-offset-4 transition-colors duration-200 hover:text-accent"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
