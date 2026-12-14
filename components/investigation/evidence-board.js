"use client";

import { useRef, useState } from "react";

const DRAG_THRESHOLD_PX = 4;
const KEYBOARD_STEP = 3;
const BOUNDS = { minX: 12, maxX: 88, minY: 18, maxY: 84 };

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function defaultPosition(index) {
  return {
    x: clamp(22 + (index % 3) * 28, 0, 100),
    y: clamp(28 + Math.floor(index / 3) * 28, 0, 100),
  };
}

function connectionLabel(count) {
  return `${count} connection${count === 1 ? "" : "s"}`;
}

export function EvidenceBoard({
  evidence,
  discoveredIds,
  positions,
  connections,
  onMovePin,
  onConnect,
  onRemoveConnection,
}) {
  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [selectedId, setSelectedId] = useState(null);

  const pinned = evidence.filter((item) => discoveredIds.includes(item.id));
  const pinnedIndexById = new Map(pinned.map((item, index) => [item.id, index]));
  const nameById = new Map(evidence.map((item) => [item.id, item.name]));

  function positionOf(item, index) {
    return positions[item.id] ?? defaultPosition(index);
  }

  function pointFor(id) {
    const index = pinnedIndexById.get(id);

    return index === undefined ? null : positionOf(pinned[index], index);
  }

  function movePin(id, next) {
    onMovePin(id, {
      x: clamp(next.x, BOUNDS.minX, BOUNDS.maxX),
      y: clamp(next.y, BOUNDS.minY, BOUNDS.maxY),
    });
  }

  function activatePin(id) {
    if (selectedId === null) {
      setSelectedId(id);
      return;
    }

    if (selectedId === id) {
      setSelectedId(null);
      return;
    }

    onConnect(selectedId, id);
    setSelectedId(null);
  }

  function handlePointerDown(event, item, index) {
    event.currentTarget.setPointerCapture(event.pointerId);
    suppressClickRef.current = false;
    dragRef.current = {
      id: item.id,
      startX: event.clientX,
      startY: event.clientY,
      origin: positionOf(item, index),
      moved: false,
    };
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    const board = boardRef.current;

    if (!drag || !board) {
      return;
    }

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (!drag.moved && Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD_PX) {
      return;
    }

    drag.moved = true;

    const rect = board.getBoundingClientRect();

    movePin(drag.id, {
      x: drag.origin.x + (deltaX / rect.width) * 100,
      y: drag.origin.y + (deltaY / rect.height) * 100,
    });
  }

  function handlePointerUp() {
    const drag = dragRef.current;

    dragRef.current = null;
    suppressClickRef.current = Boolean(drag?.moved);
  }

  function handleClick(id) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    activatePin(id);
  }

  function handleKeyDown(event, item, index) {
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

    movePin(item.id, { x: current.x + step.x, y: current.y + step.y });
  }

  const selectedName = selectedId === null ? null : nameById.get(selectedId);

  return (
    <section
      aria-labelledby="evidence-board-heading"
      className="panel mt-6 p-5 md:p-8"
    >
      <p className="eyebrow">Case wall</p>
      <h2 id="evidence-board-heading" className="display mt-3 text-4xl">
        Evidence board
      </h2>

      <p className="mt-2 text-sm leading-relaxed text-muted">
        Examined evidence is pinned here. Drag cards or use the arrow keys to arrange them. Select two cards to connect them.
      </p>

      <p aria-live="polite" className="mt-3 min-h-5 font-mono text-xs text-accent">
        {selectedName
          ? `Select another card to connect it to ${selectedName}.`
          : ""}
      </p>

      {pinned.length === 0 ? (
        <div className="bg-dots mt-5 flex h-48 items-center justify-center rounded-sm border border-dashed border-line">
          <p className="text-sm text-muted">
            Examine evidence to pin it to the board.
          </p>
        </div>
      ) : (
        <>
          <div
            ref={boardRef}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="bg-dots relative mt-5 h-[28rem] overflow-hidden rounded-sm border border-line bg-background"
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              {connections.map((link) => {
                const from = pointFor(link.from);
                const to = pointFor(link.to);

                if (!from || !to) {
                  return null;
                }

                return (
                  <line
                    key={`${link.from}-${link.to}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    vectorEffect="non-scaling-stroke"
                    strokeWidth="2"
                    className="stroke-accent"
                  />
                );
              })}
            </svg>

            {pinned.map((item, index) => {
              const point = positionOf(item, index);
              const isSelected = selectedId === item.id;
              const count = connections.filter(
                (link) => link.from === item.id || link.to === item.id
              ).length;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onPointerDown={(event) => handlePointerDown(event, item, index)}
                  onClick={() => handleClick(item.id)}
                  onKeyDown={(event) => handleKeyDown(event, item, index)}
                  style={{ left: `${point.x}%`, top: `${point.y}%` }}
                  className={
                    "absolute w-36 -translate-x-1/2 -translate-y-1/2 touch-none cursor-grab rounded-sm border p-3 text-left text-xs shadow-xl shadow-black transition-colors active:cursor-grabbing " +
                    (isSelected
                      ? "border-accent bg-primary/30"
                      : "border-line bg-elevated hover:border-muted/60")
                  }
                >
                  <span aria-hidden="true" className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full border border-background bg-accent" />
                  <span className="block font-medium text-foreground">{item.name}</span>

                  <span className="mt-1 block font-mono text-[10px] text-muted">
                    {count === 0 ? "Not connected" : connectionLabel(count)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <h3 className="label-mono">Connections</h3>

            {connections.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No connections yet.</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {connections.map((link, index) => (
                  <li
                    key={`${link.from}-${link.to}`}
                    className="flex items-center justify-between gap-3 rounded-sm border border-line bg-elevated px-3 py-2 text-sm"
                  >
                    <span className="text-foreground/85">
                      {nameById.get(link.from)} and {nameById.get(link.to)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemoveConnection(index)}
                      className="font-mono text-[11px] tracking-[0.15em] text-muted uppercase transition-colors hover:text-accent"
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
    </section>
  );
}
