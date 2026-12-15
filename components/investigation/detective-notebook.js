"use client";

import { useState } from "react";

function formatNoteTime(isoString) {
  if (!isoString) {
    return "";
  }

  const parsed = new Date(isoString);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function noteCountLabel(count) {
  return `${count} note${count === 1 ? "" : "s"}`;
}

export function DetectiveNotebook({
  notes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  saveStatus,
  boardError,
  onRetrySave,
  disabled = false,
}) {
  const [showNotes, setShowNotes] = useState(notes.length > 0);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState("");

  const handleCreate = (event) => {
    event.preventDefault();

    const text = draft.trim();

    if (!text || disabled) {
      return;
    }

    onCreateNote(draft.slice(0, 2000));
    setDraft("");
    setShowNotes(true);
  };

  const startEdit = (note) => {
    setEditingId(note.id);
    setEditDraft(note.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft("");
  };

  const saveEdit = (event, id) => {
    event.preventDefault();

    if (!editDraft.trim() || disabled) {
      return;
    }

    onUpdateNote(id, editDraft.slice(0, 2000));
    setEditingId(null);
    setEditDraft("");
  };

  return (
    <section aria-labelledby="notebook-heading" className="panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="notebook-heading" className="display text-3xl">
              Detective notebook
            </h2>
            <span className="font-mono text-xs text-muted tabular-nums">
              {noteCountLabel(notes.length)}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            Record anything you think may be important.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNotes((previous) => !previous)}
          aria-expanded={showNotes}
          className="btn btn-ghost btn-sm"
        >
          {showNotes ? "Close Notebook" : "Open Notebook"}
        </button>
      </div>

      <div
        aria-hidden={!showNotes}
        inert={!showNotes}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showNotes ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="mt-5">
            <form onSubmit={handleCreate} className="space-y-3">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                    handleCreate(event);
                  }
                }}
                aria-label="New detective note"
                placeholder="Write your observations and deductions here..."
                rows={3}
                maxLength={2000}
                disabled={disabled}
                className="field resize-y font-mono text-sm"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-muted">
                  {saveStatus === "saving"
                    ? "Saving notes..."
                    : saveStatus === "saved"
                      ? "Saved to case file"
                      : ""}
                </span>

                <button
                  type="submit"
                  disabled={!draft.trim() || disabled}
                  className="btn btn-crimson btn-sm"
                >
                  Add Note
                </button>
              </div>
            </form>

            {boardError && (
              <div role="alert" className="notice-error mt-4 flex flex-wrap items-center justify-between gap-3">
                <span>{boardError}</span>
                <button
                  type="button"
                  onClick={onRetrySave}
                  disabled={saveStatus === "saving"}
                  className="btn btn-light btn-sm"
                >
                  Retry Save
                </button>
              </div>
            )}

            {notes.length === 0 ? (
              <div className="mt-5 rounded-sm border border-dashed border-line p-5 text-center">
                <p className="text-sm text-muted">
                  No notes recorded yet. Add your first observation above.
                </p>
              </div>
            ) : (
              <ul className="mt-5 flex flex-col gap-3" aria-label="Saved detective notes">
                {notes.map((note) => {
                  const isEditing = editingId === note.id;
                  const isEdited =
                    note.updatedAt &&
                    note.createdAt &&
                    note.updatedAt !== note.createdAt;
                  const timestamp = formatNoteTime(note.updatedAt || note.createdAt);

                  return (
                    <li
                      key={note.id}
                      className="animate-dossier rounded-sm border border-line bg-elevated p-3.5 transition-colors duration-200 hover:border-muted/50"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 pb-2">
                        <span className="font-mono text-[10px] tracking-[0.15em] text-muted uppercase">
                          {timestamp || "Recorded"}
                          {isEdited ? " /// Edited" : ""}
                        </span>

                        {!isEditing && (
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => startEdit(note)}
                              disabled={disabled}
                              className="font-mono text-[11px] tracking-[0.15em] text-muted uppercase transition-colors hover:text-foreground disabled:opacity-50"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteNote(note.id)}
                              disabled={disabled}
                              className="font-mono text-[11px] tracking-[0.15em] text-muted uppercase transition-colors hover:text-accent disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <form
                          onSubmit={(event) => saveEdit(event, note.id)}
                          className="mt-3 space-y-2.5 animate-message"
                        >
                          <textarea
                            value={editDraft}
                            onChange={(event) => setEditDraft(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                cancelEdit();
                              } else if (
                                (event.ctrlKey || event.metaKey) &&
                                event.key === "Enter"
                              ) {
                                saveEdit(event, note.id);
                              }
                            }}
                            aria-label="Edit detective note"
                            rows={3}
                            maxLength={2000}
                            disabled={disabled}
                            className="field resize-y font-mono text-sm"
                          />

                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={cancelEdit}
                              disabled={disabled}
                              className="btn btn-ghost btn-sm"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={!editDraft.trim() || disabled}
                              className="btn btn-crimson btn-sm"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      ) : (
                        <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                          {note.text}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
