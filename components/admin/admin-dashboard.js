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
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
            Case Admin
          </p>

          <h1 className="mt-2 text-3xl font-bold">Manage cases</h1>
        </div>

        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="rounded-lg border border-zinc-700 px-4 py-2 text-sm transition hover:bg-zinc-800 disabled:opacity-50"
        >
          Sign out
        </button>
      </header>

      {error?.status === 401 ? (
        <p role="alert" className="mt-8 text-red-400">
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
        <p role="alert" className="mt-8 text-red-400">
          {error.message}
        </p>
      ) : isLoading ? (
        <p className="mt-8 text-zinc-500">Loading cases...</p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-[16rem_1fr]">
          <nav aria-label="Cases" className="space-y-2">
            <button
              type="button"
              onClick={() => setSelection(NEW_CASE)}
              className="w-full rounded-lg bg-white px-4 py-3 text-left text-sm font-semibold text-black transition hover:bg-zinc-200"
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
                  "w-full rounded-lg border px-4 py-3 text-left text-sm transition " +
                  (selection === caseItem.id
                    ? "border-white bg-zinc-800"
                    : "border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900")
                }
              >
                <span className="block font-mono text-xs text-zinc-500">
                  #{String(caseItem.id).padStart(2, "0")}
                </span>

                <span className="mt-1 block font-medium">{caseItem.title}</span>
              </button>
            ))}
          </nav>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            {selection === null ? (
              <p className="text-zinc-400">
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
