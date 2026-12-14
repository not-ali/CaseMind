"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import useSWR from "swr";
import { CaseEditor } from "@/components/admin/case-editor";

const NEW_CASE = "new";

async function fetchAdminCases(url) {
  const response = await fetch(url, { cache: "no-store" });
  const body = await response.json();

  if (!response.ok) {
    const error = new Error(body.error || "Could not load cases.");
    error.status = response.status;
    throw error;
  }

  return body.cases;
}

export function AdminDashboard() {
  const router = useRouter();
  const { data: cases, error, isLoading, mutate } = useSWR(
    "/api/admin/cases",
    fetchAdminCases
  );
  const [selection, setSelection] = useState(null);
  const [signingOut, setSigningOut] = useState(false);

  const selectedCase =
    typeof selection === "number"
      ? cases?.find((caseItem) => caseItem.id === selection) ?? null
      : null;
  const editorKey =
    selection === null
      ? "none"
      : `${selection}-${selectedCase?.updated_at ?? "new"}`;

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  }

  async function handleSaved(savedCase) {
    await mutate();
    setSelection(savedCase.id);
  }

  async function handleDeleted() {
    await mutate();
    setSelection(null);
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-8">
        <div>
          <p className="eyebrow">Bureau command /// Case admin</p>

          <h1 className="display mt-4 text-6xl md:text-7xl">Manage cases</h1>
        </div>

        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="btn btn-ghost btn-sm"
        >
          Sign out
        </button>
      </header>

      {error?.status === 401 ? (
        <p role="alert" className="notice-error mt-8">
          {error.message}{" "}
          <button
            type="button"
            onClick={() => router.refresh()}
            className="underline underline-offset-4"
          >
            Go to sign in
          </button>
        </p>
      ) : error ? (
        <p role="alert" className="notice-error mt-8">
          {error.message}
        </p>
      ) : isLoading ? (
        <p className="mt-8 font-mono text-sm text-muted">Loading cases...</p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-[16rem_1fr]">
          <nav aria-label="Cases" className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setSelection(NEW_CASE)}
              className="btn btn-crimson w-full justify-start py-3"
            >
              New case
            </button>

            {cases.map((caseItem) => (
              <button
                key={caseItem.id}
                type="button"
                onClick={() => setSelection(caseItem.id)}
                aria-current={selection === caseItem.id ? "true" : undefined}
                className={
                  "w-full rounded-sm border px-4 py-3 text-left text-sm transition-colors " +
                  (selection === caseItem.id
                    ? "border-accent bg-primary/15"
                    : "border-line bg-surface hover:border-muted/50")
                }
              >
                <span className="block font-mono text-xs text-accent">
                  {`CM-${String(caseItem.id).padStart(2, "0")}`}
                </span>

                <span className="mt-1 block font-medium">{caseItem.title}</span>
              </button>
            ))}
          </nav>

          <section className="panel p-6">
            {selection === null ? (
              <p className="text-muted">
                Select a case to edit it, or create a new one.
              </p>
            ) : (
              <CaseEditor
                key={editorKey}
                caseRecord={selectedCase}
                onSaved={handleSaved}
                onDeleted={handleDeleted}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
}
