"use client";

import { useState } from "react";

const NEW_SUSPECTS = [
  {
    id: "first-suspect",
    name: "Full Name",
    role: "Role",
    description: "",
    background: "",
  },
];

const NEW_VARIATIONS = [
  {
    culprit: "first-suspect",
    solution: "",
    evidence: [],
    questions: {},
  },
];

const fieldClass =
  "mt-2 w-full rounded-lg border border-zinc-700 bg-black px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-zinc-500";

function formatJson(value) {
  return JSON.stringify(value, null, 2);
}

export function CaseEditor({ caseRecord, onSaved, onDeleted }) {
  const isNew = caseRecord === null;
  const [title, setTitle] = useState(caseRecord?.title ?? "");
  const [description, setDescription] = useState(caseRecord?.description ?? "");
  const [suspectsText, setSuspectsText] = useState(
    formatJson(caseRecord?.suspects ?? NEW_SUSPECTS)
  );
  const [variationsText, setVariationsText] = useState(
    formatJson(caseRecord?.variations ?? NEW_VARIATIONS)
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    let payload;

    try {
      payload = {
        title,
        description,
        suspects: JSON.parse(suspectsText),
        variations: JSON.parse(variationsText),
      };
    } catch {
      setMessage("");
      setError(
        "Suspects and variations must be valid JSON. Check for missing commas, brackets, or quotes."
      );
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        isNew ? "/api/admin/cases" : `/api/admin/cases/${caseRecord.id}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error || "Could not save the case.");
      }

      setMessage("Case saved.");
      onSaved(body.case);
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!caseRecord || deleting) {
      return;
    }

    if (!window.confirm(`Delete "${caseRecord.title}"? This cannot be undone.`)) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/cases/${caseRecord.id}`, {
        method: "DELETE",
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error || "Could not delete the case.");
      }

      onDeleted(caseRecord.id);
    } catch (requestError) {
      setError(requestError.message);
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">
          {isNew ? "New case" : `Edit case #${String(caseRecord.id).padStart(2, "0")}`}
        </h2>

        {!isNew && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg border border-red-900 px-4 py-2 text-sm text-red-400 transition hover:bg-red-950 disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete case"}
          </button>
        )}
      </div>

      <div>
        <label htmlFor="case-title" className="text-sm text-zinc-400">
          Title
        </label>
        <input
          id="case-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          maxLength={200}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="case-description" className="text-sm text-zinc-400">
          Description
        </label>
        <textarea
          id="case-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          required
          maxLength={2000}
          rows={3}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="case-suspects" className="text-sm text-zinc-400">
          Suspects (JSON)
        </label>
        <p className="mt-1 text-xs text-zinc-500">
          Each suspect needs id (lowercase, numbers, hyphens), name, role. Optional: description, background.
        </p>
        <textarea
          id="case-suspects"
          value={suspectsText}
          onChange={(event) => setSuspectsText(event.target.value)}
          spellCheck={false}
          rows={14}
          className={`${fieldClass} font-mono text-xs`}
        />
      </div>

      <div>
        <label htmlFor="case-variations" className="text-sm text-zinc-400">
          Variations (JSON)
        </label>
        <p className="mt-1 text-xs text-zinc-500">
          Each variation needs culprit (a suspect id), solution, evidence (id, name, description), and questions keyed by suspect id. Each question is {"question", "answer"}.
        </p>
        <textarea
          id="case-variations"
          value={variationsText}
          onChange={(event) => setVariationsText(event.target.value)}
          spellCheck={false}
          rows={26}
          className={`${fieldClass} font-mono text-xs`}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="text-sm text-emerald-400">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-white px-5 py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
      >
        {saving ? "Saving..." : isNew ? "Create case" : "Save changes"}
      </button>
    </form>
  );
}
