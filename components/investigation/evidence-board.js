"use client";

import { useRef, useState } from "react";

const DRAG_THRESHOLD_PX = 4;
const KEYBOARD_STEP = 3;
const BOUNDS = { minX: 12, maxX: 88, minY: 18, maxY: 84 };

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function defaultPosition(index) {
  return clamp(
    { x: 22 + (index % 3) * 28, y: 28 + Math.floor(index / 3) * 28 },
    0,
    100
  );
}

function sameConnection(link, firstId, secondId) {
  return (
    (link.from === firstId && link.to === secondId) ||
    (link.from === secondId && link.to === firstId)
  );
}

function connectionLabel(count) {
  return `${count} connection${count === 1 ? "" : "s"}`;
}

export function EvidenceBoard({ evidence, discoveredIds }) {
  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [positions, setPositions] = useState({});
  const [connections, setConnections] = useState([]);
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
    setPositions((previous) => ({
      ...previous,
      [id]: {
        x: clamp(next.x, BOUNDS.minX, BOUNDS.maxX),
        y: clamp(next.y, BOUNDS.minY, BOUNDS.maxY),
      },
    }));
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

    setConnections((previous) =>
      previous.some((link) => sameConnection(link, selectedId, id))
        ? previous
        : [...previous, { from: selectedId, to: id }]
    );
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
      className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900 p-6"
    >
      <h2 id="evidence-board-heading" className="text-xl font-semibold">
        Evidence Board
      </h2>

      <p className="mt-1 text-sm text-neutral-500">
        Examined evidence is pinned here. Drag cards or use the arrow keys to arrange them. Select two cards to connect them.
      </p>

      <p aria-live="polite" className="mt-3 min-h-5 text-sm text-neutral-400">
        {selectedName
          ? `Select another card to connect it to ${selectedName}.`
          : ""}
      </p>

      {pinned.length === 0 ? (
        <div className="mt-5 flex h-48 items-center justify-center rounded-xl border border-dashed border-neutral-700">
          <p className="text-sm text-neutral-500">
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
            className="relative mt-5 h-96 overflow-hidden rounded-xl border border-dashed border-neutral-700 bg-black"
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
                    className="stroke-neutral-500"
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
                    "absolute w-36 -translate-x-1/2 -translate-y-1/2 touch-none cursor-grab rounded-lg border p-3 text-left text-xs shadow-lg transition-colors active:cursor-grabbing " +
                    (isSelected
                      ? "border-white bg-neutral-800"
                      : "border-neutral-700 bg-neutral-900 hover:border-neutral-500")
                  }
                >
                  <span className="block font-medium text-white">{item.name}</span>

                  <span className="mt-1 block text-neutral-500">
                    {count === 0 ? "Not connected" : connectionLabel(count)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-medium text-neutral-400">Connections</h3>

            {connections.length === 0 ? (
              <p className="mt-2 text-sm text-neutral-500">No connections yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {connections.map((link, index) => (
                  <li
                    key={`${link.from}-${link.to}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-neutral-800 px-3 py-2 text-sm"
                  >
                    <span className="text-neutral-300">
                      {nameById.get(link.from)} and {nameById.get(link.to)}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setConnections((previous) =>
                          previous.filter((_, position) => position !== index)
                        )
                      }
                      className="text-xs text-neutral-400 transition hover:text-white"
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
