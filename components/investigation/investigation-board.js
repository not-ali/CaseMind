"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EvidenceBoard } from "@/components/investigation/evidence-board";
import { DetectiveNotebook } from "@/components/investigation/detective-notebook";
import { SuspectProfile } from "@/components/investigation/suspect-profile";

const BOARD_SAVE_DELAY_MS = 350;

function createNoteId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function InvestigationBoard({ caseData, variation, initialBoard }) {
  const router = useRouter();
  const caseId = String(caseData.id);
  const variationIndex = variation.index;
  const evidence = variation.evidence;
  const questions = variation.questions;

  const [progressSaving, setProgressSaving] = useState(false);
  const [progressError, setProgressError] = useState("");
  const [pendingRequest, setPendingRequest] = useState(null);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [newlyDiscoveredId, setNewlyDiscoveredId] = useState(null);
  const [selectedSuspect, setSelectedSuspect] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const normalizedInitialBoard = {
    discoveredIds: initialBoard?.discoveredIds ?? [],
    positions: initialBoard?.positions ?? {},
    connections: initialBoard?.connections ?? [],
    notes: initialBoard?.notes ?? [],
  };

  const [board, setBoard] = useState(normalizedInitialBoard);
  const [boardSaveStatus, setBoardSaveStatus] = useState("idle");
  const [boardError, setBoardError] = useState("");
  const boardRef = useRef(normalizedInitialBoard);
  const saveTimerRef = useRef(null);
  const saveSeqRef = useRef(0);
  const dirtyRef = useRef(false);
  const discoveredClues = board.discoveredIds;

  const persistBoard = async (snapshot) => {
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = null;
    dirtyRef.current = false;

    const seq = ++saveSeqRef.current;
    setBoardSaveStatus("saving");
    setBoardError("");

    try {
      const bodyString = JSON.stringify({
        caseId,
        variationIndex,
        ...snapshot,
      });

      const response = await fetch("/api/investigation-board", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        keepalive: bodyString.length < 60000,
        body: bodyString,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save the evidence board.");
      }

      if (seq === saveSeqRef.current) {
        setBoardSaveStatus("saved");
        setBoardError("");
      }
    } catch (error) {
      if (seq === saveSeqRef.current) {
        dirtyRef.current = true;
        setBoardSaveStatus("error");
        setBoardError(error.message || "Could not save the evidence board.");
      }
    }
  };

  const updateBoard = (changes, { immediate = false } = {}) => {
    const next = { ...boardRef.current, ...changes };

    boardRef.current = next;
    setBoard(next);
    dirtyRef.current = true;

    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = null;

    if (immediate) {
      persistBoard(next);
      return;
    }

    setBoardSaveStatus("saving");
    saveTimerRef.current = setTimeout(
      () => persistBoard(next),
      BOARD_SAVE_DELAY_MS
    );
  };

  const retryBoardSave = () => {
    persistBoard(boardRef.current);
  };

  const movePin = (id, point, { commit = false } = {}) => {
    const existing = boardRef.current.positions[id] ?? {};

    updateBoard(
      {
        positions: {
          ...boardRef.current.positions,
          [id]: { ...existing, x: point.x, y: point.y },
        },
      },
      { immediate: commit }
    );
  };

  const updatePinMeta = (id, meta) => {
    const existing = boardRef.current.positions[id];
    const discoveredIndex = Math.max(0, boardRef.current.discoveredIds.indexOf(id));
    const base = existing ?? {
      x: Math.min(88, Math.max(12, 22 + (discoveredIndex % 3) * 28)),
      y: Math.min(84, Math.max(18, 28 + Math.floor(discoveredIndex / 3) * 28)),
    };

    updateBoard(
      {
        positions: {
          ...boardRef.current.positions,
          [id]: { ...base, ...meta },
        },
      },
      { immediate: true }
    );
  };

  const organizePins = (nextPositions) => {
    updateBoard({ positions: nextPositions }, { immediate: true });
  };

  const connectPins = (fromId, toId) => {
    const { connections } = boardRef.current;
    const alreadyConnected = connections.some(
      (link) =>
        (link.from === fromId && link.to === toId) ||
        (link.from === toId && link.to === fromId)
    );

    if (alreadyConnected) {
      return;
    }

    updateBoard(
      { connections: [...connections, { from: fromId, to: toId }] },
      { immediate: true }
    );
  };

  const removeConnection = (index) => {
    updateBoard(
      {
        connections: boardRef.current.connections.filter(
          (_, position) => position !== index
        ),
      },
      { immediate: true }
    );
  };

  const createNote = (text) => {
    const now = new Date().toISOString();
    const newNote = {
      id: createNoteId(),
      text,
      createdAt: now,
      updatedAt: now,
    };

    updateBoard(
      { notes: [newNote, ...boardRef.current.notes] },
      { immediate: true }
    );
  };

  const updateNote = (id, text) => {
    const now = new Date().toISOString();

    updateBoard(
      {
        notes: boardRef.current.notes.map((note) =>
          note.id === id ? { ...note, text, updatedAt: now } : note
        ),
      },
      { immediate: true }
    );
  };

  const deleteNote = (id) => {
    updateBoard(
      {
        notes: boardRef.current.notes.filter((note) => note.id !== id),
      },
      { immediate: true }
    );
  };

  useEffect(() => {
    const flushPending = () => {
      if (!dirtyRef.current && !saveTimerRef.current) {
        return;
      }

      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
      dirtyRef.current = false;

      const bodyString = JSON.stringify({
        caseId,
        variationIndex,
        ...boardRef.current,
      });

      fetch("/api/investigation-board", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        keepalive: bodyString.length < 60000,
        body: bodyString,
      }).catch(() => {});
    };

    window.addEventListener("pagehide", flushPending);

    return () => {
      window.removeEventListener("pagehide", flushPending);
      flushPending();
    };
  }, [caseId, variationIndex]);

  const [showAccusation, setShowAccusation] = useState(false);

  const [accusedSuspect, setAccusedSuspect] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [result, setResult] = useState(null);
  const [revealed, setRevealed] = useState(null);

  const formatTime = (seconds) => {
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const remainingSeconds = String(seconds % 60).padStart(2, "0");

    return `${minutes}:${remainingSeconds}`;
  };

  useEffect(() => {
    if (!timerRunning) {
      return;
    }

    const timer = setInterval(() => {
      setElapsedSeconds((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timerRunning]);

  const restartInvestigation = () => {
    if (progressSaving) {
      return;
    }

    router.replace(
      `/investigate?case=${caseId}&prev=${variationIndex}&run=${Date.now()}`
    );
  };

  const discoveryTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (discoveryTimerRef.current) {
        clearTimeout(discoveryTimerRef.current);
      }
    };
  }, []);

  const selectEvidence = (item) => {
    setSelectedEvidence(item);
    setSelectedSuspect(null);

    if (!boardRef.current.discoveredIds.includes(item.id)) {
      setNewlyDiscoveredId(item.id);
      clearTimeout(discoveryTimerRef.current);
      discoveryTimerRef.current = setTimeout(() => {
        setNewlyDiscoveredId(null);
      }, 1100);

      const currentPositions = boardRef.current.positions;
      const slotIndex = boardRef.current.discoveredIds.length;
      const nextPositions = currentPositions[item.id]
        ? currentPositions
        : {
            ...currentPositions,
            [item.id]: {
              x: Math.min(88, Math.max(12, 22 + (slotIndex % 3) * 28)),
              y: Math.min(84, Math.max(18, 28 + Math.floor(slotIndex / 3) * 28)),
              size: "standard",
              expanded: true,
            },
          };

      updateBoard(
        {
          discoveredIds: [...boardRef.current.discoveredIds, item.id],
          positions: nextPositions,
        },
        { immediate: true }
      );
    }
  };

  const selectSuspect = (suspect) => {
    setSelectedSuspect(suspect);
    setSelectedEvidence(null);
    setChatMessages([]);
    setChatInput("");
    setChatError("");
  };

  const askPresetQuestion = (item) => {
    if (!selectedSuspect) return;

    setChatMessages((previous) => [
      ...previous,
      { role: "user", text: item.question },
      {
        role: "model",
        text: item.answer,
        source: "preset",
      },
    ]);
  };

  const sendAIQuestion = async (event) => {
    event.preventDefault();

    const message = chatInput.trim();

    if (
      !message ||
      chatLoading ||
      !selectedSuspect ||
      progressSaving
    ) {
      return;
    }

    const previousMessages = chatMessages;

    setChatInput("");
    setChatError("");
    setChatLoading(true);

    setChatMessages((previous) => [
      ...previous,
      { role: "user", text: message },
    ]);

    try {
      const response = await fetch("/api/interrogate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          caseId,
          variationIndex,
          suspectId: selectedSuspect.id,
          history: previousMessages,
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "The suspect could not respond."
        );
      }

      setChatMessages((previous) => [
        ...previous,
        { role: "model", text: data.answer },
      ]);
    } catch (error) {
      setChatError(
        error.message || "Something went wrong. Try again."
      );
    } finally {
      setChatLoading(false);
    }
  };

  const submitProgress = async (request) => {
    if (progressSaving) {
      return false;
    }

    setProgressSaving(true);
    setProgressError("");
    setPendingRequest(request);

    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          caseId,
          variationIndex,
          elapsedSeconds,
          ...request,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not save progress."
        );
      }

      setRevealed(
        data.culprit
          ? { culprit: data.culprit, solution: data.solution }
          : null
      );
      setResult(data.outcome);
      setTimerRunning(false);
      setPendingRequest(null);

      return true;
    } catch (error) {
      setProgressError(
        error.message || "Could not save progress."
      );

      return false;
    } finally {
      setProgressSaving(false);
    }
  };

  const makeAccusation = async (event) => {
    event.preventDefault();

    if (
      result !== null ||
      progressSaving ||
      !accusedSuspect ||
      !reasoning.trim()
    ) {
      return;
    }

    setTimerRunning(false);
    setShowAccusation(false);

    const saved = await submitProgress({ suspectId: accusedSuspect });

    if (!saved) {
      setTimerRunning(true);
    }
  };

  const revealCulprit = async () => {
    if (result !== "wrong" || progressSaving) return;

    await submitProgress({ reveal: true });
  };

  const retryProgressSave = async () => {
    if (!pendingRequest || progressSaving) return;

    await submitProgress(pendingRequest);
  };

  const progressNotice = progressError ? (
    <div role="alert" className="notice-error mt-4">
      <p>{progressError}</p>

      <button
        type="button"
        onClick={retryProgressSave}
        disabled={progressSaving}
        className="btn btn-light btn-sm mt-3"
      >
        {progressSaving ? "Saving..." : "Retry Save"}
      </button>
    </div>
  ) : null;

  const caseCode = `CM-${String(caseId).padStart(2, "0")}`;

  if (result === "correct" || result === "revealed") {
    const culprit = revealed?.culprit;

    return (
      <main className="bg-stripes flex-1 px-5 py-14 md:px-8">
        <div className="mx-auto max-w-3xl animate-dossier">
          <Link href="/cases" className="label-mono transition-colors hover:text-foreground">
            {"<- Back to case files"}
          </Link>

          <article className="panel relative mt-8 overflow-hidden">
            <div className="border-b border-line bg-primary/15 px-6 py-4 md:px-10">
              <p className="eyebrow animate-slide-left">
                {`${caseCode} /// ${result === "correct" ? "Case solved" : "Mystery uncovered"}`}
              </p>
            </div>

            <div className="p-6 md:p-10">
              <h1 className="display animate-hero-title text-6xl text-balance [animation-delay:80ms] md:text-8xl">
                {result === "correct" ? "You found the culprit" : "The culprit revealed"}
              </h1>

              <p className="mt-5 leading-relaxed text-muted">
                {result === "correct"
                  ? "Your accusation was correct. Your investigation led you to the right conclusion."
                  : "The investigation is over. Here is what really happened."}
              </p>

              <p className="mt-4 label-mono">
                {"Investigation time "}
                <span className="font-mono text-base tracking-normal text-foreground tabular-nums">
                  {formatTime(elapsedSeconds)}
                </span>
              </p>

              <div className="mt-10 animate-slide-left border-l-2 border-accent bg-elevated p-6 [animation-delay:140ms]">
                <p className="label-mono">The culprit</p>
                <h2 className="display mt-2 text-5xl">{culprit?.name || "Unknown"}</h2>
                <p className="mt-1 text-sm text-muted">{culprit?.role || ""}</p>
              </div>

              {result === "correct" && (
                <div className="mt-6 animate-slide-left rounded-sm border border-line p-6 [animation-delay:210ms]">
                  <p className="label-mono">Your reasoning</p>
                  <p className="mt-3 leading-relaxed text-foreground/85">{reasoning}</p>
                </div>
              )}

              <div className="mt-6 animate-slide-left rounded-sm border border-line bg-background p-6 [animation-delay:280ms]">
                <p className="label-mono">What actually happened</p>
                <p className="mt-3 leading-relaxed text-foreground/85">{revealed?.solution}</p>
              </div>

              {progressNotice}

              <button
                onClick={restartInvestigation}
                disabled={progressSaving}
                className="btn btn-light mt-10 px-6 py-3 text-lg"
              >
                Play This Case Again
              </button>
            </div>
          </article>
        </div>
      </main>
    );
  }

  if (result === "wrong") {
    const accused = caseData.suspects.find(
      (suspect) => suspect.id === accusedSuspect
    );

    return (
      <main className="bg-stripes flex-1 px-5 py-14 md:px-8">
        <div className="mx-auto max-w-3xl animate-dossier">
          <Link href="/cases" className="label-mono transition-colors hover:text-foreground">
            {"<- Back to case files"}
          </Link>

          <article className="panel mt-8 overflow-hidden">
            <div className="border-b border-line px-6 py-4 md:px-10">
              <p className="eyebrow animate-slide-left">{`${caseCode} /// Investigation update`}</p>
            </div>

            <div className="p-6 md:p-10">
              <h1 className="display animate-hero-title text-6xl text-balance [animation-delay:80ms] md:text-8xl">
                Your accusation was incorrect
              </h1>

              <p className="mt-5 leading-relaxed text-muted">
                {accused?.name || "Your chosen suspect"} was not responsible
                for what happened. Reconsider the information you collected
                before reaching another conclusion.
              </p>

              <p className="mt-4 label-mono">
                {"Investigation time "}
                <span className="font-mono text-base tracking-normal text-foreground tabular-nums">
                  {formatTime(elapsedSeconds)}
                </span>
              </p>

              <div className="mt-10 animate-slide-left rounded-sm border border-line bg-elevated p-6 [animation-delay:140ms]">
                <p className="label-mono">Your reasoning</p>
                <p className="mt-3 leading-relaxed text-foreground/85">{reasoning}</p>
              </div>

              <div className="mt-6 animate-slide-left border-l-2 border-accent bg-background p-6 [animation-delay:210ms]">
                <p className="label-mono">Why this conclusion was incorrect</p>
                <p className="mt-3 leading-relaxed text-foreground/85">
                  The information you considered does not establish that{" "}
                  {accused?.name || "your chosen suspect"} was responsible.
                  Suspicious details are not necessarily proof of guilt.
                  Review the case before deciding what to do next.
                </p>
              </div>

              {progressNotice}

              <div className="mt-10">
                <button
                  onClick={revealCulprit}
                  disabled={progressSaving}
                  className="btn btn-crimson px-6 py-3 text-lg"
                >
                  {progressSaving && pendingRequest?.reveal
                    ? "Saving..."
                    : "Reveal the Culprit"}
                </button>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Your incorrect accusation has been saved. Revealing the
                  culprit will also be recorded as a completed investigation.
                </p>
              </div>
            </div>
          </article>
        </div>
      </main>
    );
  }

  const questionList = selectedSuspect ? questions[selectedSuspect.id] : null;

  return (
    <main className="bg-stripes flex-1 px-4 py-8 sm:px-6 md:py-12">
      <div className="mx-auto max-w-7xl">
        <header className="border-b border-line pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link href="/cases" className="label-mono transition-colors hover:text-foreground">
              {"<- Case files"}
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-3 rounded-sm border border-line bg-surface px-4 py-2"
                aria-label="Investigation time"
              >
                <span className="size-1.5 animate-blink rounded-full bg-accent" aria-hidden="true" />
                <span className="label-mono">Time</span>
                <span className="font-mono text-lg tabular-nums text-foreground">
                  {formatTime(elapsedSeconds)}
                </span>
              </div>

              <button
                onClick={restartInvestigation}
                disabled={progressSaving}
                className="btn btn-ghost btn-sm"
              >
                Restart Case
              </button>
            </div>
          </div>

          <p className="eyebrow mt-8 animate-slide-left">{`${caseCode} /// Active investigation`}</p>

          <h1 className="display mt-4 animate-hero-title text-6xl text-balance [animation-delay:60ms] md:text-8xl">{caseData.title}</h1>

          <p className="mt-4 max-w-3xl animate-slide-left leading-relaxed text-muted [animation-delay:120ms]">{caseData.description}</p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div className="flex flex-col gap-6">
            <section aria-labelledby="evidence-heading" className="panel p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 id="evidence-heading" className="display text-3xl">Evidence</h2>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {discoveredClues.length} / {evidence.length} examined
                </span>
              </div>

              <div className="mt-3 h-1 overflow-hidden bg-line" aria-hidden="true">
                <div
                  className="h-full bg-accent transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    width: `${evidence.length ? (discoveredClues.length / evidence.length) * 100 : 0}%`,
                  }}
                />
              </div>

              {evidence.length > 0 ? (
                <ul className="mt-5 flex flex-col gap-2">
                  {evidence.map((item, index) => {
                    const itemId = item.id ?? index;
                    const itemName = item.name || item.title || "Evidence";
                    const isDiscovered = discoveredClues.includes(itemId);
                    const isActive = selectedEvidence?.id === item.id;
                    const isJustDiscovered = newlyDiscoveredId === item.id;

                    return (
                      <li key={itemId}>
                        <button
                          onClick={() => selectEvidence(item)}
                          aria-pressed={isActive}
                          className={
                            "group flex w-full items-center justify-between gap-3 rounded-sm border px-4 py-3 text-left transition-[transform,translate,scale,border-color,background-color,box-shadow] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1 active:scale-[0.99] " +
                            (isJustDiscovered
                              ? "border-accent bg-primary/25 shadow-[0_0_24px_-8px_rgba(181,42,58,0.85)]"
                              : isActive
                                ? "border-accent bg-primary/15"
                                : "border-line bg-elevated hover:border-muted/60")
                          }
                        >
                          <span className="flex items-center gap-3">
                            <span className="font-mono text-[11px] text-muted transition-colors group-hover:text-accent">
                              {`EV-${String(index + 1).padStart(2, "0")}`}
                            </span>
                            <span className="font-medium text-foreground">{itemName}</span>
                          </span>
                          <span
                            className={`font-mono text-[10px] tracking-[0.15em] uppercase transition-colors duration-200 ${
                              isJustDiscovered
                                ? "text-foreground"
                                : isDiscovered
                                  ? "text-muted"
                                  : "text-accent"
                            }`}
                          >
                            {isJustDiscovered
                              ? "Logged"
                              : isDiscovered
                                ? "Examined"
                                : "Inspect"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="mt-5 rounded-sm border border-dashed border-line p-6 text-center">
                  <p className="text-foreground">No evidence added yet</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Evidence and clues will appear here once we develop the
                    case content.
                  </p>
                </div>
              )}
            </section>

            <section aria-labelledby="suspects-heading" className="panel p-5">
              <h2 id="suspects-heading" className="display text-3xl">Suspects</h2>
              <p className="mt-1 text-sm text-muted">Review the people connected to this case.</p>

              <ul className="mt-5 flex flex-col gap-2">
                {caseData.suspects.map((suspect) => {
                  const isActive = selectedSuspect?.id === suspect.id;

                  return (
                    <li key={suspect.id}>
                      <button
                        onClick={() => selectSuspect(suspect)}
                        aria-pressed={isActive}
                        className={
                          "group flex w-full items-center gap-4 rounded-sm border p-3 text-left transition-[transform,translate,scale,border-color,background-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-1 active:scale-[0.99] " +
                          (isActive
                            ? "border-accent bg-primary/15"
                            : "border-line bg-elevated hover:border-muted/60")
                        }
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-11 shrink-0 items-center justify-center rounded-sm border bg-background font-display text-xl transition-[border-color,color,transform,scale] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                            isActive
                              ? "border-accent/60 text-accent"
                              : "border-line text-muted group-hover:border-accent/50 group-hover:text-foreground"
                          }`}
                        >
                          {suspect.name?.charAt(0) ?? "?"}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-foreground">{suspect.name}</span>
                          <span className="block truncate text-sm text-muted">{suspect.role}</span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-mono text-xs text-muted transition-[transform,translate,color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:text-accent"
                        >
                          {"->"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <DetectiveNotebook
              notes={board.notes}
              onCreateNote={createNote}
              onUpdateNote={updateNote}
              onDeleteNote={deleteNote}
              saveStatus={boardSaveStatus}
              boardError={boardError}
              onRetrySave={retryBoardSave}
              disabled={progressSaving}
            />
          </div>

          <section aria-live="polite" className="panel flex flex-col p-5 md:p-8">
            {!selectedEvidence && !selectedSuspect && (
              <div className="flex flex-1 flex-col items-center justify-center py-16 text-center animate-fade-in">
                <p className="eyebrow">Awaiting orders</p>
                <h2 className="display mt-4 text-5xl">Investigation</h2>
                <p className="mt-4 max-w-md leading-relaxed text-muted">
                  Examine evidence and question suspects carefully. Important
                  information may only become meaningful when combined with
                  other details.
                </p>
              </div>
            )}

            {selectedEvidence && (
              <div key={`evidence-${selectedEvidence.id}`} className="animate-dossier">
                <p className="eyebrow">Evidence inspection</p>
                <h2 className="display mt-4 text-5xl md:text-6xl">
                  {selectedEvidence.name || selectedEvidence.title || "Evidence"}
                </h2>
                <p className="mt-6 max-w-3xl border-l border-accent pl-5 leading-relaxed text-foreground/85">
                  {selectedEvidence.description || "No further details available."}
                </p>
                <button
                  onClick={() => setSelectedEvidence(null)}
                  className="btn btn-ghost btn-sm mt-8"
                >
                  Close Evidence
                </button>
              </div>
            )}

            {selectedSuspect && (
              <div key={`suspect-${selectedSuspect.id}`} className="flex flex-col animate-dossier">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow">Interrogation</p>
                    <h2 className="display mt-4 text-5xl md:text-6xl">{selectedSuspect.name}</h2>
                    <p className="mt-1 text-muted">{selectedSuspect.role}</p>
                  </div>
                  <button
                    onClick={() => setSelectedSuspect(null)}
                    className="btn btn-ghost btn-sm"
                  >
                    End Interrogation
                  </button>
                </div>

                <SuspectProfile suspect={selectedSuspect} />

                {Array.isArray(questionList) && questionList.length > 0 ? (
                  <div className="mt-6">
                    <p className="label-mono mb-3">Suggested questions</p>
                    <div className="flex flex-wrap gap-2">
                      {questionList.map((item, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => askPresetQuestion(item)}
                          className="rounded-sm border border-line bg-elevated px-3 py-2 text-left text-sm text-foreground/85 transition-[transform,translate,scale,border-color,background-color,color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-accent hover:bg-surface hover:text-foreground active:scale-[0.98]"
                        >
                          {item.question}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 rounded-sm border border-dashed border-line p-6">
                    <p className="font-medium">Interrogation coming soon</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      We will add this suspect&apos;s questions and answers
                      when we develop the investigation content.
                    </p>
                  </div>
                )}

                <div className="mt-6 overflow-hidden rounded-sm border border-line bg-background">
                  <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
                    <h3 className="display text-2xl">Interrogation room</h3>
                    <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] text-accent uppercase">
                      <span className="size-1.5 animate-blink rounded-full bg-accent" aria-hidden="true" />
                      {`Recording /// ${selectedSuspect.name}`}
                    </p>
                  </div>

                  <div className="flex max-h-[28rem] min-h-48 flex-col gap-4 overflow-y-auto p-5">
                    {chatMessages.length === 0 && (
                      <div className="flex flex-1 flex-col items-center justify-center text-center">
                        <p className="text-sm text-foreground">Start the interrogation</p>
                        <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
                          Choose a suggested question above or ask the suspect
                          something yourself.
                        </p>
                      </div>
                    )}

                    {chatMessages.map((message, index) => (
                      <div
                        key={index}
                        className={`animate-message ${
                          message.role === "user" ? "flex justify-end" : "flex justify-start"
                        }`}
                      >
                        <div
                          className={
                            "max-w-[90%] rounded-sm px-4 py-3 " +
                            (message.role === "user"
                              ? "border border-primary/60 bg-primary/20 text-foreground"
                              : "border border-line bg-elevated text-foreground/85")
                          }
                        >
                          <p className="mb-1 font-mono text-[10px] tracking-[0.15em] text-muted uppercase">
                            {message.role === "user" ? "Detective" : selectedSuspect.name}
                            {message.source === "preset" ? " /// Case file" : ""}
                          </p>
                          <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
                        </div>
                      </div>
                    ))}

                    {chatLoading && (
                      <p className="animate-fade-in font-mono text-xs text-muted">
                        {selectedSuspect.name} is responding<span className="animate-blink">...</span>
                      </p>
                    )}
                  </div>

                  {chatError && (
                    <p role="alert" className="px-5 pb-3 text-sm text-accent">{chatError}</p>
                  )}

                  <form onSubmit={sendAIQuestion} className="border-t border-line p-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(event) => setChatInput(event.target.value)}
                        maxLength={1000}
                        aria-label={`Ask ${selectedSuspect.name} a question`}
                        placeholder={`Ask ${selectedSuspect.name} a question...`}
                        disabled={chatLoading || progressSaving}
                        className="field min-w-0 flex-1"
                      />
                      <button
                        type="submit"
                        disabled={chatLoading || !chatInput.trim() || progressSaving}
                        className="btn btn-crimson px-5 py-3"
                      >
                        Send
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </section>
        </div>

        <EvidenceBoard
          evidence={evidence}
          discoveredIds={discoveredClues}
          positions={board.positions}
          connections={board.connections}
          notes={board.notes}
          onMovePin={movePin}
          onUpdatePinMeta={updatePinMeta}
          onOrganizePins={organizePins}
          onConnect={connectPins}
          onRemoveConnection={removeConnection}
          onCreateNote={createNote}
          onUpdateNote={updateNote}
          onDeleteNote={deleteNote}
          saveStatus={boardSaveStatus}
          boardError={boardError}
          onRetrySave={retryBoardSave}
          disabled={progressSaving}
        />

        <section aria-labelledby="accusation-heading" className="panel mt-6 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-primary/10 p-5 md:px-8">
            <div>
              <p className="eyebrow">Final stage</p>
              <h2 id="accusation-heading" className="display mt-3 text-4xl">Final accusation</h2>
              <p className="mt-1 text-sm text-muted">Make an accusation when you can explain your conclusion.</p>
            </div>

            <button
              onClick={() => setShowAccusation(!showAccusation)}
              disabled={progressSaving}
              aria-expanded={showAccusation}
              className={showAccusation ? "btn btn-ghost btn-sm" : "btn btn-crimson px-6 py-3 text-lg"}
            >
              {showAccusation ? "Close" : "Make Accusation"}
            </button>
          </div>

          <div className="px-5 md:px-8">{!result && progressNotice}</div>

          <div
            aria-hidden={!showAccusation}
            inert={!showAccusation}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              showAccusation ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <form onSubmit={makeAccusation} className="p-5 md:p-8">
                <fieldset>
                  <legend className="label-mono">Who do you accuse?</legend>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {caseData.suspects.map((suspect) => (
                      <button
                        key={suspect.id}
                        type="button"
                        aria-pressed={accusedSuspect === suspect.id}
                        onClick={() => setAccusedSuspect(suspect.id)}
                        className={
                          "card-motion rounded-sm border p-4 text-left hover:-translate-y-0.5 hover:scale-[1.015] active:scale-[0.985] " +
                          (accusedSuspect === suspect.id
                            ? "border-accent bg-primary/20 shadow-[0_0_0_1px_rgba(181,42,58,0.3)]"
                            : "border-line bg-elevated hover:border-muted/60")
                        }
                      >
                        <p className="display text-2xl">{suspect.name}</p>
                        <p className="mt-1 text-xs text-muted">{suspect.role}</p>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label htmlFor="reasoning" className="label-mono mt-8 block">
                  Why are you accusing this person?
                </label>
                <textarea
                  id="reasoning"
                  value={reasoning}
                  onChange={(event) => setReasoning(event.target.value)}
                  required
                  placeholder="Explain the evidence and reasoning behind your accusation..."
                  rows={5}
                  className="field mt-3 resize-y"
                />

                <button
                  type="submit"
                  disabled={!accusedSuspect || !reasoning.trim() || progressSaving}
                  className="btn btn-crimson mt-6 px-6 py-3 text-lg"
                >
                  {progressSaving ? "Saving Investigation..." : "Submit Accusation"}
                </button>
              </form>
            </div>
          </div>
        </section>

        <footer className="py-10 text-center">
          <p className="label-mono">CaseMind /// Every detail matters</p>
        </footer>
      </div>
    </main>
  );
}
