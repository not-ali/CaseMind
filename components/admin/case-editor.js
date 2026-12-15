"use client";

import { useEffect, useState } from "react";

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

const STATUS_LABELS = {
  draft: "Draft",
  published: "Published",
};

const STATUS_BADGE_CLASSES = {
  draft: "border-line bg-elevated text-foreground",
  published: "border-accent/50 bg-primary/20 text-accent",
};

export function CaseEditor({ caseRecord, onSaved, onDeleted }) {
  const isNew = caseRecord === null;
  const currentStatus = isNew ? "draft" : caseRecord.status || "published";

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
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const busy = saving || statusUpdating || deleting;

  useEffect(() => {
    if (!confirmDeleteOpen) {
      return;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !deleting) {
        setConfirmDeleteOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmDeleteOpen, deleting]);

  function buildFormPayload(nextStatus) {
    try {
      return {
        title,
        description,
        suspects: JSON.parse(suspectsText),
        variations: JSON.parse(variationsText),
        status: nextStatus,
      };
    } catch {
      setMessage("");
      setError(
        "Suspects and variations must be valid JSON. Check for missing commas, brackets, or quotes."
      );
      return null;
    }
  }

  async function saveWithStatus(nextStatus, successMessage) {
    const payload = buildFormPayload(nextStatus);

    if (!payload) {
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

      setMessage(successMessage);
      setSaving(false);
      onSaved(body.case);
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (busy) {
      return;
    }

    await saveWithStatus(
      currentStatus,
      isNew ? "Draft case created." : "Case saved."
    );
  }

  async function handleStatusTransition(nextStatus, successMessage) {
    if (!caseRecord || busy) {
      return;
    }

    setStatusUpdating(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/admin/cases/${caseRecord.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error || "Could not update case status.");
      }

      setMessage(successMessage);
      setStatusUpdating(false);
      onSaved(body.case);
    } catch (requestError) {
      setError(requestError.message);
      setStatusUpdating(false);
    }
  }

  async function handleDelete() {
    if (!caseRecord || busy) {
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

      setConfirmDeleteOpen(false);
      onDeleted(caseRecord.id);
    } catch (requestError) {
      setError(requestError.message);
      setDeleting(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="flex animate-dossier flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="display text-4xl">
              {isNew ? "New draft case" : `Edit case CM-${String(caseRecord.id).padStart(2, "0")}`}
            </h2>

            <span
              className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors duration-200 ${
                STATUS_BADGE_CLASSES[currentStatus] ?? STATUS_BADGE_CLASSES.draft
              }`}
            >
              {STATUS_LABELS[currentStatus] ?? currentStatus}
            </span>
          </div>

          {!isNew && (
            <div className="flex flex-wrap items-center gap-2">
              {currentStatus === "draft" && (
                <button
                  type="button"
                  onClick={() => saveWithStatus("published", "Case published.")}
                  disabled={busy}
                  className="btn btn-crimson btn-sm"
                >
                  {saving ? "Publishing..." : "Publish case"}
                </button>
              )}

              {currentStatus === "published" && (
                <button
                  type="button"
                  onClick={() =>
                    handleStatusTransition("draft", "Case moved back to Draft.")
                  }
                  disabled={busy}
                  className="btn btn-ghost btn-sm"
                >
                  {statusUpdating ? "Updating..." : "Move to Draft"}
                </button>
              )}

              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                disabled={busy}
                className="btn btn-sm border border-primary/60 text-accent transition-colors duration-200 hover:border-accent hover:bg-primary/20"
              >
                {deleting ? "Deleting..." : "Delete case"}
              </button>
            </div>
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
          disabled={busy}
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
          disabled={busy}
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
          disabled={busy}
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
          disabled={busy}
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

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="btn btn-light px-6 py-3 text-lg"
        >
          {saving
            ? "Saving..."
            : isNew
              ? "Create draft"
              : currentStatus === "draft"
                ? "Save draft"
                : "Save changes"}
        </button>

        {!isNew && currentStatus === "draft" && (
          <button
            type="button"
            onClick={() => saveWithStatus("published", "Case published.")}
            disabled={busy}
            className="btn btn-crimson px-6 py-3 text-lg"
          >
            {saving ? "Publishing..." : "Publish case"}
          </button>
        )}
      </div>
      </form>

      {confirmDeleteOpen && caseRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-case-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => {
            if (!deleting) {
              setConfirmDeleteOpen(false);
            }
          }}
        >
          <div
            className="panel w-full max-w-md border-accent/50 p-6 shadow-2xl shadow-black animate-dossier"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="eyebrow">Bureau archive /// Deletion</p>
            <h3 id="delete-case-dialog-title" className="display mt-4 text-4xl">
              Delete case file
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {`Delete "${caseRecord.title}"? This cannot be undone.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-line pt-5">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                disabled={deleting}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="btn btn-crimson btn-sm"
              >
                {deleting ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
