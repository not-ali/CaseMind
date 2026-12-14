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
  "field mt-2 text-sm";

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
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <h2 className="display text-4xl">
          {isNew ? "New case" : `Edit case CM-${String(caseRecord.id).padStart(2, "0")}`}
        </h2>

        {!isNew && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="btn btn-sm border border-primary/60 text-accent hover:bg-primary/20"
          >
            {deleting ? "Deleting..." : "Delete case"}
          </button>
        )}
      </div>

      <div>
        <label htmlFor="case-title" className="label-mono">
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
        <label htmlFor="case-description" className="label-mono">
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
        <label htmlFor="case-suspects" className="label-mono">
          Suspects (JSON)
        </label>
        <p className="mt-1 text-xs leading-relaxed text-muted">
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
        <label htmlFor="case-variations" className="label-mono">
          Variations (JSON)
        </label>
        <p className="mt-1 text-xs leading-relaxed text-muted">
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
        <p role="alert" className="notice-error">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="notice-ok">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="btn btn-light self-start px-6 py-3 text-lg"
      >
        {saving ? "Saving..." : isNew ? "Create case" : "Save changes"}
      </button>
    </form>
  );
}
