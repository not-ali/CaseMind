"use client";

import { useRef, useState } from "react";

const DRAG_THRESHOLD_PX = 4;
const KEYBOARD_STEP = 3;
const BOUNDS = { minX: 12, maxX: 88, minY: 18, maxY: 84 };
const CARD_SIZES = ["compact", "standard", "wide"];
const CARD_SIZE_LABELS = {
  compact: "Compact",
  standard: "Standard",
  wide: "Wide",
};
const CARD_WIDTH_CLASSES = {
  compact: "w-44 sm:w-48",
  standard: "w-52 sm:w-60",
  wide: "w-64 sm:w-72",
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function defaultPosition(index) {
  return {
    x: clamp(22 + (index % 3) * 28, BOUNDS.minX, BOUNDS.maxX),
    y: clamp(28 + Math.floor(index / 3) * 28, BOUNDS.minY, BOUNDS.maxY),
  };
}

function computeOrganizedPositions(pinned, existingPositions) {
  const count = pinned.length;

  if (count === 0) {
    return {};
  }

  const cols = count === 1 ? 1 : count === 2 ? 2 : count <= 6 ? 3 : 4;
  const rows = Math.ceil(count / cols);
  const next = {};

  pinned.forEach((item, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const itemsInRow = row === rows - 1 ? count - row * cols : cols;
    const xSpan = BOUNDS.maxX - BOUNDS.minX;
    const ySpan = BOUNDS.maxY - BOUNDS.minY;

    const x =
      itemsInRow === 1
        ? 50
        : clamp(
            BOUNDS.minX + 6 + (col / (itemsInRow - 1)) * (xSpan - 12),
            BOUNDS.minX,
            BOUNDS.maxX
          );
    const y =
      rows === 1
        ? 48
        : clamp(
            BOUNDS.minY + 4 + (row / (rows - 1)) * (ySpan - 8),
            BOUNDS.minY,
            BOUNDS.maxY
          );

    const prev = existingPositions?.[item.id];
    const entry = {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
    };

    if (prev?.size && CARD_SIZES.includes(prev.size)) {
      entry.size = prev.size;
    }

    if (typeof prev?.expanded === "boolean") {
      entry.expanded = prev.expanded;
    }

    next[item.id] = entry;
  });

  return next;
}

function connectionLabel(count) {
  return `${count} link${count === 1 ? "" : "s"}`;
}

function noteCountLabel(count) {
  return `${count} note${count === 1 ? "" : "s"}`;
}

function itemLabel(item) {
  return item?.name || item?.title || "Evidence";
}

function nextCardSize(currentSize) {
  const index = CARD_SIZES.indexOf(currentSize);

  return CARD_SIZES[(index + 1) % CARD_SIZES.length];
}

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

export function EvidenceBoard({
  evidence,
  discoveredIds,
  positions,
  connections,
  notes = [],
  onMovePin,
  onUpdatePinMeta,
  onOrganizePins,
  onConnect,
  onRemoveConnection,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  saveStatus = "idle",
  boardError = "",
  onRetrySave,
  disabled = false,
}) {
  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);

  const [selectedId, setSelectedId] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [hoveredConnectionKey, setHoveredConnectionKey] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  const [noteDraft, setNoteDraft] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editNoteDraft, setEditNoteDraft] = useState("");

  const pinned = evidence.filter((item) => discoveredIds.includes(item.id));
  const pinnedIndexById = new Map(pinned.map((item, index) => [item.id, index]));
  const evidenceIndexById = new Map(
    evidence.map((item, index) => [item.id, index])
  );
  const nameById = new Map(
    evidence.map((item) => [item.id, itemLabel(item)])
  );

  function positionOf(item, index) {
    const saved = positions[item.id];
    const fallback = defaultPosition(index);

    if (!saved || !Number.isFinite(saved.x) || !Number.isFinite(saved.y)) {
      return fallback;
    }

    return saved;
  }

  function cardSizeOf(item) {
    const size = positions[item.id]?.size;

    return CARD_SIZES.includes(size) ? size : "standard";
  }

  function isExpandedOf(item) {
    const expanded = positions[item.id]?.expanded;

    return typeof expanded === "boolean" ? expanded : true;
  }

  function pointFor(id) {
    const index = pinnedIndexById.get(id);

    return index === undefined ? null : positionOf(pinned[index], index);
  }

  function clampPoint(next) {
    return {
      x: clamp(next.x, BOUNDS.minX, BOUNDS.maxX),
      y: clamp(next.y, BOUNDS.minY, BOUNDS.maxY),
    };
  }

  function movePin(id, next, options) {
    onMovePin(id, clampPoint(next), options);
  }

  function activatePin(id) {
    if (selectedId === null) {
      setSelectedId(id);
      setStatusMessage("");
      return;
    }

    if (selectedId === id) {
      setSelectedId(null);
      setStatusMessage("");
      return;
    }

    const alreadyConnected = connections.some(
      (link) =>
        (link.from === selectedId && link.to === id) ||
        (link.from === id && link.to === selectedId)
    );

    const firstName = nameById.get(selectedId) || "Evidence";
    const secondName = nameById.get(id) || "Evidence";

    if (alreadyConnected) {
      setSelectedId(null);
      setStatusMessage(`${firstName} and ${secondName} are already connected.`);
      return;
    }

    onConnect(selectedId, id);
    setSelectedId(null);
    setStatusMessage(`Connected ${firstName} and ${secondName}.`);
  }

  function computeDraggedPoint(event, drag) {
    const board = boardRef.current;

    if (!board) {
      return null;
    }

    const rect = board.getBoundingClientRect();

    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    return clampPoint({
      x: drag.origin.x + (deltaX / rect.width) * 100,
      y: drag.origin.y + (deltaY / rect.height) * 100,
    });
  }

  function handlePointerDown(event, item, index) {
    if (event.target instanceof Element && event.target.closest("[data-board-action]")) {
      return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore environments that do not support pointer capture.
    }

    const origin = positionOf(item, index);

    suppressClickRef.current = false;
    dragRef.current = {
      id: item.id,
      startX: event.clientX,
      startY: event.clientY,
      origin,
      moved: false,
      lastPoint: origin,
    };
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;

    if (!drag) {
      return;
    }

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (!drag.moved && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD_PX) {
      return;
    }

    if (!drag.moved) {
      drag.moved = true;
      setDraggingId(drag.id);
    }

    const nextPoint = computeDraggedPoint(event, drag);

    if (!nextPoint) {
      return;
    }

    drag.lastPoint = nextPoint;
    onMovePin(drag.id, nextPoint, { commit: false });
  }

  function handlePointerUp(event) {
    const drag = dragRef.current;

    dragRef.current = null;
    setDraggingId(null);

    if (!drag) {
      return;
    }

    suppressClickRef.current = Boolean(drag.moved);

    if (drag.moved) {
      const finalPoint = computeDraggedPoint(event, drag) ?? drag.lastPoint;
      onMovePin(drag.id, finalPoint, { commit: true });
    }
  }

  function handlePointerCancel() {
    const drag = dragRef.current;

    dragRef.current = null;
    setDraggingId(null);
    suppressClickRef.current = false;

    if (drag?.moved && drag.lastPoint) {
      onMovePin(drag.id, drag.lastPoint, { commit: true });
    }
  }

  function handleCardClick(event, id) {
    if (event.target instanceof Element && event.target.closest("[data-board-action]")) {
      return;
    }

    event.stopPropagation();

    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    activatePin(id);
  }

  function handleKeyDown(event, item, index) {
    if (event.target instanceof Element && event.target.closest("button, textarea, input")) {
      return;
    }

    if (event.key === "Escape" && selectedId !== null) {
      event.preventDefault();
      setSelectedId(null);
      setStatusMessage("Selection cleared.");
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activatePin(item.id);
      return;
    }

    const steps = {
      ArrowLeft: { x: -KEYBOARD_STEP, y: 0 },
      ArrowRight: { x: KEYBOARD_STEP, y: 0 },
      ArrowUp: { x: 0, y: -KEYBOARD_STEP },
      ArrowDown: { x: 0, y: KEYBOARD_STEP },
    };
    const step = steps[event.key];

    if (!step) {
      return;
    }

    event.preventDefault();

    const current = positionOf(item, index);

    movePin(item.id, { x: current.x + step.x, y: current.y + step.y }, { commit: true });
  }

  function handleAutoOrganize() {
    if (!onOrganizePins || pinned.length === 0) {
      return;
    }

    const nextPositions = computeOrganizedPositions(pinned, positions);
    onOrganizePins(nextPositions);
    setStatusMessage("Organized discovered evidence cards across the board.");
  }

  function handleCreateNoteSubmit(event) {
    event.preventDefault();

    if (!onCreateNote || disabled || !noteDraft.trim()) {
      return;
    }

    onCreateNote(noteDraft.slice(0, 2000));
    setNoteDraft("");
  }

  function handleStartEditNote(note) {
    setEditingNoteId(note.id);
    setEditNoteDraft(note.text);
  }

  function handleCancelEditNote() {
    setEditingNoteId(null);
    setEditNoteDraft("");
  }

  function handleSaveEditNote(event, noteId) {
    event.preventDefault();

    if (!onUpdateNote || disabled || !editNoteDraft.trim()) {
      return;
    }

    onUpdateNote(noteId, editNoteDraft.slice(0, 2000));
    setEditingNoteId(null);
    setEditNoteDraft("");
  }

  const selectedName = selectedId === null ? null : nameById.get(selectedId);
  const liveAnnouncement = selectedName
    ? `Linking from ${selectedName} — select another card to connect, or press Escape to cancel.`
    : statusMessage;

  const visibleConnections = connections
    .map((link, index) => {
      const from = pointFor(link.from);
      const to = pointFor(link.to);

      if (!from || !to) {
        return null;
      }

      return {
        index,
        key: `${link.from}-${link.to}`,
        fromId: link.from,
        toId: link.to,
        from,
        to,
        midX: (from.x + to.x) / 2,
        midY: (from.y + to.y) / 2,
        fromName: nameById.get(link.from) || "Evidence",
        toName: nameById.get(link.to) || "Evidence",
      };
    })
    .filter(Boolean);

  return (
    <section
      aria-labelledby="evidence-board-heading"
      className="panel mt-6 p-5 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Case wall</p>
          <h2 id="evidence-board-heading" className="display mt-3 text-4xl">
            Evidence board
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-sm border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] text-muted tabular-nums">
            {pinned.length} / {evidence.length} pinned
          </span>
          <span className="rounded-sm border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] text-muted tabular-nums">
            {connections.length} link{connections.length === 1 ? "" : "s"}
          </span>

          {pinned.length > 0 && onOrganizePins && (
            <button
              type="button"
              onClick={handleAutoOrganize}
              className="btn btn-ghost btn-sm"
            >
              Auto-Organize
            </button>
          )}

          <div className="flex items-center gap-2 font-mono text-xs text-muted">
            {saveStatus === "saving" && <span>Saving board...</span>}
            {saveStatus === "saved" && <span>Board saved</span>}
            {saveStatus === "error" && (
              <span className="text-accent">Save failed</span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-muted">
        Discovered clues appear here as evidence cards. Drag any card to arrange your workspace, resize or collapse details, and link related evidence with crimson threads.
      </p>

      <div className="mt-3 flex min-h-7 flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="font-mono text-xs text-accent">
          {liveAnnouncement}
        </p>

        {selectedName && (
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setStatusMessage("");
            }}
            className="font-mono text-[11px] tracking-[0.15em] text-muted uppercase transition-colors hover:text-foreground"
          >
            Cancel selection
          </button>
        )}
      </div>

      {boardError && (
        <div role="alert" className="notice-error mt-3 flex flex-wrap items-center justify-between gap-3">
          <span>{boardError}</span>
          {onRetrySave && (
            <button
              type="button"
              onClick={onRetrySave}
              disabled={saveStatus === "saving"}
              className="btn btn-light btn-sm"
            >
              Retry Save
            </button>
          )}
        </div>
      )}

      {pinned.length === 0 ? (
        <div className="bg-dots mt-5 flex h-56 items-center justify-center rounded-sm border border-dashed border-line px-4 text-center">
          <p className="text-sm text-muted">
            Examine evidence in the dossier to pin discovered clues onto your board.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-x-auto rounded-sm border border-line bg-background">
            <div
              ref={boardRef}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              onClick={() => {
                if (selectedId !== null) {
                  setSelectedId(null);
                  setStatusMessage("");
                }
              }}
              className="bg-dots relative h-[32rem] min-w-[600px] select-none overflow-hidden sm:h-[36rem] lg:h-[40rem]"
            >
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {visibleConnections.map((link) => {
                  const isHighlighted =
                    hoveredConnectionKey === link.key ||
                    selectedId === link.fromId ||
                    selectedId === link.toId ||
                    draggingId === link.fromId ||
                    draggingId === link.toId ||
                    hoveredId === link.fromId ||
                    hoveredId === link.toId;

                  return (
                    <g key={link.key}>
                      <line
                        x1={link.from.x}
                        y1={link.from.y}
                        x2={link.to.x}
                        y2={link.to.y}
                        vectorEffect="non-scaling-stroke"
                        strokeWidth={isHighlighted ? "3" : "2"}
                        className={`transition-[stroke,stroke-width,opacity] duration-200 ${
                          isHighlighted
                            ? "stroke-accent opacity-100"
                            : "stroke-accent/75 opacity-85"
                        }`}
                      />
                    </g>
                  );
                })}
              </svg>

              {visibleConnections.map((link) => {
                const isHighlighted =
                  hoveredConnectionKey === link.key ||
                  selectedId === link.fromId ||
                  selectedId === link.toId ||
                  hoveredId === link.fromId ||
                  hoveredId === link.toId;

                return (
                  <button
                    key={`unlink-${link.key}`}
                    type="button"
                    data-board-action="true"
                    aria-label={`Disconnect ${link.fromName} and ${link.toName}`}
                    title={`Disconnect ${link.fromName} and ${link.toName}`}
                    onPointerEnter={() => setHoveredConnectionKey(link.key)}
                    onPointerLeave={() => setHoveredConnectionKey(null)}
                    onClick={(event) => {
                      event.stopPropagation();
                      onRemoveConnection(link.index);
                      setStatusMessage(
                        `Disconnected ${link.fromName} and ${link.toName}.`
                      );
                    }}
                    style={{ left: `${link.midX}%`, top: `${link.midY}%` }}
                    className={`absolute z-15 flex size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border font-mono text-xs leading-none transition-[border-color,background-color,color,transform,scale] duration-200 ${
                      isHighlighted
                        ? "scale-110 border-accent bg-primary text-foreground shadow-lg shadow-black/70"
                        : "border-line bg-surface/95 text-muted hover:scale-110 hover:border-accent hover:bg-primary hover:text-foreground"
                    }`}
                  >
                    ×
                  </button>
                );
              })}

              {pinned.map((item, index) => {
                const point = positionOf(item, index);
                const cardSize = cardSizeOf(item);
                const isExpanded = isExpandedOf(item);
                const isSelected = selectedId === item.id;
                const isDragging = draggingId === item.id;
                const count = connections.filter(
                  (link) => link.from === item.id || link.to === item.id
                ).length;
                const evidenceIndex = evidenceIndexById.get(item.id) ?? index;
                const code = `EV-${String(evidenceIndex + 1).padStart(2, "0")}`;
                const title = itemLabel(item);
                const description =
                  item.description || "No further details available.";

                return (
                  <div
                    key={item.id}
                    role="group"
                    tabIndex={0}
                    aria-label={`${code} ${title}, ${count === 0 ? "not connected" : connectionLabel(count)}`}
                    onPointerDown={(event) => handlePointerDown(event, item, index)}
                    onPointerEnter={() => setHoveredId(item.id)}
                    onPointerLeave={() =>
                      setHoveredId((prev) => (prev === item.id ? null : prev))
                    }
                    onClick={(event) => handleCardClick(event, item.id)}
                    onKeyDown={(event) => handleKeyDown(event, item, index)}
                    style={{ left: `${point.x}%`, top: `${point.y}%` }}
                    className={
                      `group/pin absolute -translate-x-1/2 -translate-y-1/2 touch-none cursor-grab rounded-sm border p-3 text-left shadow-xl shadow-black/80 transition-[border-color,background-color,box-shadow,scale,width] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:cursor-grabbing ${CARD_WIDTH_CLASSES[cardSize]} ` +
                      (isDragging
                        ? "z-30 scale-[1.04] border-accent bg-elevated shadow-2xl ring-1 ring-accent/70"
                        : isSelected
                          ? "z-25 scale-[1.03] border-accent bg-primary/25 shadow-[0_0_0_1px_rgba(181,42,58,0.5)]"
                          : "z-10 border-line bg-elevated/95 hover:z-20 hover:border-accent/65")
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full border border-background bg-accent transition-[transform,scale] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isSelected || isDragging ? "scale-125" : "group-hover/pin:scale-110"
                      }`}
                    />

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] tracking-[0.15em] text-muted uppercase">
                        {code}
                      </span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          count > 0 ? "text-accent" : "text-muted"
                        }`}
                      >
                        {count === 0 ? "Unlinked" : connectionLabel(count)}
                      </span>
                    </div>

                    <h3 className="mt-1 text-sm leading-snug font-semibold text-foreground">
                      {title}
                    </h3>

                    {isExpanded && (
                      <p className="mt-1.5 line-clamp-4 border-l border-accent/60 pl-2 text-xs leading-relaxed text-foreground/80">
                        {description}
                      </p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-line/80 pt-2">
                      <button
                        type="button"
                        data-board-action="true"
                        aria-pressed={isSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          activatePin(item.id);
                        }}
                        className={`cursor-pointer rounded-sm border px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors ${
                          isSelected
                            ? "border-accent bg-primary text-foreground"
                            : "border-line bg-surface text-muted hover:border-accent hover:text-foreground"
                        }`}
                      >
                        {isSelected ? "Cancel" : selectedId ? "Link Here" : "Connect"}
                      </button>

                      <div className="flex items-center gap-1">
                        {onUpdatePinMeta && (
                          <>
                            <button
                              type="button"
                              data-board-action="true"
                              title={`Resize card (currently ${CARD_SIZE_LABELS[cardSize]})`}
                              aria-label={`Resize ${title} card, currently ${CARD_SIZE_LABELS[cardSize]}`}
                              onClick={(event) => {
                                event.stopPropagation();
                                onUpdatePinMeta(item.id, {
                                  size: nextCardSize(cardSize),
                                });
                              }}
                              className="cursor-pointer rounded-sm border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted uppercase transition-colors hover:border-muted hover:text-foreground"
                            >
                              {CARD_SIZE_LABELS[cardSize]}
                            </button>

                            <button
                              type="button"
                              data-board-action="true"
                              aria-expanded={isExpanded}
                              aria-label={`${isExpanded ? "Collapse" : "Expand"} ${title} details`}
                              onClick={(event) => {
                                event.stopPropagation();
                                onUpdatePinMeta(item.id, {
                                  expanded: !isExpanded,
                                });
                              }}
                              className="cursor-pointer rounded-sm border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted uppercase transition-colors hover:border-muted hover:text-foreground"
                            >
                              {isExpanded ? "Less" : "More"}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5">
            <h3 className="label-mono">Connections</h3>

            {visibleConnections.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                No connections yet. Click Connect on any two evidence cards to link them.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {visibleConnections.map((link) => (
                  <li
                    key={link.key}
                    onPointerEnter={() => setHoveredConnectionKey(link.key)}
                    onPointerLeave={() => setHoveredConnectionKey(null)}
                    className="animate-slide-left flex items-center justify-between gap-3 rounded-sm border border-line bg-elevated px-3 py-2 text-sm transition-colors duration-150 hover:border-accent/50"
                  >
                    <span className="text-foreground/85">
                      {link.fromName} and {link.toName}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        onRemoveConnection(link.index);
                        setStatusMessage(
                          `Disconnected ${link.fromName} and ${link.toName}.`
                        );
                      }}
                      className="cursor-pointer font-mono text-[11px] tracking-[0.15em] text-muted uppercase transition-colors hover:text-accent"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {onCreateNote && (
        <div className="mt-7 border-t border-line pt-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="display text-3xl">Personal investigation notes</h3>
                <span className="font-mono text-xs text-muted tabular-nums">
                  {noteCountLabel(notes.length)}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Your private workspace notes — kept separate from official case evidence and saved automatically.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateNoteSubmit} className="mt-4 space-y-3">
            <textarea
              value={noteDraft}
              onChange={(event) => setNoteDraft(event.target.value)}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
                  handleCreateNoteSubmit(event);
                }
              }}
              aria-label="New personal investigation note"
              placeholder="Write a personal theory, timeline check, or deduction..."
              rows={3}
              maxLength={2000}
              disabled={disabled}
              className="field resize-y font-mono text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[11px] text-muted">
                {saveStatus === "saving"
                  ? "Syncing notes..."
                  : saveStatus === "saved"
                    ? "Synced with notebook"
                    : "Ctrl/Cmd + Enter to save"}
              </span>

              <button
                type="submit"
                disabled={!noteDraft.trim() || disabled}
                className="btn btn-crimson btn-sm"
              >
                Add Note
              </button>
            </div>
          </form>

          {notes.length === 0 ? (
            <div className="mt-4 rounded-sm border border-dashed border-line bg-background/60 p-4 text-center">
              <p className="text-sm text-muted">
                No personal notes added yet.
              </p>
            </div>
          ) : (
            <ul
              aria-label="Personal investigation notes"
              className="mt-4 grid gap-3 md:grid-cols-2"
            >
              {notes.map((note) => {
                const isEditing = editingNoteId === note.id;
                const isEdited =
                  note.updatedAt &&
                  note.createdAt &&
                  note.updatedAt !== note.createdAt;
                const timestamp = formatNoteTime(note.updatedAt || note.createdAt);

                return (
                  <li
                    key={note.id}
                    className="rounded-sm border border-line/90 border-l-2 border-l-accent/70 bg-background/80 p-3.5 transition-colors duration-200 hover:border-muted/50"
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
                            onClick={() => handleStartEditNote(note)}
                            disabled={disabled}
                            className="cursor-pointer font-mono text-[11px] tracking-[0.15em] text-muted uppercase transition-colors hover:text-foreground disabled:opacity-50"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteNote(note.id)}
                            disabled={disabled}
                            className="cursor-pointer font-mono text-[11px] tracking-[0.15em] text-muted uppercase transition-colors hover:text-accent disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditing ? (
                      <form
                        onSubmit={(event) => handleSaveEditNote(event, note.id)}
                        className="mt-3 space-y-2.5"
                      >
                        <textarea
                          value={editNoteDraft}
                          onChange={(event) => setEditNoteDraft(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Escape") {
                              handleCancelEditNote();
                            } else if (
                              (event.ctrlKey || event.metaKey) &&
                              event.key === "Enter"
                            ) {
                              handleSaveEditNote(event, note.id);
                            }
                          }}
                          aria-label="Edit personal investigation note"
                          rows={3}
                          maxLength={2000}
                          disabled={disabled}
                          className="field resize-y font-mono text-sm"
                        />

                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={handleCancelEditNote}
                            disabled={disabled}
                            className="btn btn-ghost btn-sm"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!editNoteDraft.trim() || disabled}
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
      )}
    </section>
  );
}
