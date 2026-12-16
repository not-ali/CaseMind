"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { CaseEditor } from "@/components/admin/case-editor";
import {
  ADMIN_CONTROL_HIDDEN_KEY,
  ADMIN_SESSION_EVENT,
} from "@/components/admin/floating-admin-control";

const NEW_CASE = "new";

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "draft", label: "Drafts" },
  { id: "published", label: "Published" },
];

const STATUS_STYLES = {
  draft: "border-line bg-elevated text-foreground",
  published: "border-accent/50 bg-primary/20 text-accent",
};

const STATUS_LABELS = {
  draft: "Draft",
  published: "Published",
};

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
  const [statusFilter, setStatusFilter] = useState("all");
  const [signingOut, setSigningOut] = useState(false);

  const selectedCase =
    typeof selection === "number"
      ? cases?.find((caseItem) => caseItem.id === selection) ?? null
      : null;
  const editorKey =
    selection === null
      ? "none"
      : `${selection}-${selectedCase?.status ?? "new"}-${selectedCase?.updated_at ?? "new"}`;

  const counts = (cases ?? []).reduce(
    (acc, caseItem) => {
      const status = caseItem.status || "published";
      acc.all += 1;
      acc[status] = (acc[status] ?? 0) + 1;
      return acc;
    },
    { all: 0, draft: 0, published: 0 }
  );

  const filteredCases = (cases ?? []).filter((caseItem) => {
    if (statusFilter === "all") {
      return true;
    }

    return (caseItem.status || "published") === statusFilter;
  });

  useEffect(() => {
    if (error?.status === 401) {
      window.dispatchEvent(
        new CustomEvent(ADMIN_SESSION_EVENT, { detail: { authenticated: false } })
      );
    }
  }, [error]);

  async function signOut() {
    setSigningOut(true);
    await fetch("/api/admin/session", { method: "DELETE" });
    try {
      window.sessionStorage.removeItem(ADMIN_CONTROL_HIDDEN_KEY);
    } catch {
      // Ignore storage errors in restricted environments.
    }
        window.dispatchEvent(
      new CustomEvent(ADMIN_SESSION_EVENT, { detail: { authenticated: false } })
    );
    router.replace("/admin");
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
          <p className="eyebrow animate-slide-left">Bureau command /// Case admin</p>

          <h1 className="display mt-4 animate-hero-title text-6xl [animation-delay:60ms] md:text-7xl">
            Manage cases
          </h1>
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
        <p className="mt-8 animate-fade-in font-mono text-sm text-muted">
          Loading cases<span className="animate-blink">...</span>
        </p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-[17rem_1fr]">
          <nav aria-label="Cases" className="flex animate-slide-left flex-col gap-3">
            <button
              type="button"
              onClick={() => setSelection(NEW_CASE)}
              className="btn btn-crimson w-full justify-start py-3"
            >
              New draft case
            </button>

            <div
              role="group"
              aria-label="Filter cases by status"
              className="grid grid-cols-3 gap-1.5"
            >
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.id;

                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(filter.id)}
                    className={
                      "rounded-sm border px-2.5 py-2 text-left font-mono text-[10px] tracking-[0.14em] uppercase transition-[border-color,background-color,color,transform,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] " +
                      (active
                        ? "border-accent bg-primary/20 text-foreground"
                        : "border-line bg-surface text-muted hover:border-muted/50 hover:text-foreground")
                    }
                  >
                    {`${filter.label} (${counts[filter.id] ?? 0})`}
                  </button>
                );
              })}
            </div>

            {filteredCases.length === 0 ? (
              <p className="animate-fade-in rounded-sm border border-dashed border-line px-4 py-6 text-center font-mono text-xs text-muted">
                No cases in this view.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {filteredCases.map((caseItem, index) => {
                  const status = caseItem.status || "published";

                  return (
                    <button
                      key={caseItem.id}
                      type="button"
                      onClick={() => setSelection(caseItem.id)}
                      aria-current={selection === caseItem.id ? "true" : undefined}
                      style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
                      className={
                        "animate-slide-left w-full rounded-sm border px-4 py-3 text-left text-sm transition-[transform,translate,scale,border-color,background-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-0.5 active:scale-[0.99] " +
                        (selection === caseItem.id
                          ? "border-accent bg-primary/15"
                          : "border-line bg-surface hover:border-muted/50")
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-accent">
                          {`CM-${String(caseItem.id).padStart(2, "0")}`}
                        </span>
                        <span
                          className={`rounded-sm border px-1.5 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase transition-colors duration-200 ${
                            STATUS_STYLES[status] ?? STATUS_STYLES.draft
                          }`}
                        >
                          {STATUS_LABELS[status] ?? status}
                        </span>
                      </div>

                      <span className="mt-1.5 block font-medium">
                        {caseItem.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </nav>

          <section className="panel animate-dossier p-6">
            {selection === null ? (
              <p className="text-muted">
                Select a case to manage or edit it, or create a new draft.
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
