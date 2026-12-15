"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { caseNumber, caseVisual } from "@/components/cases/case-card";
import { LOCKED_CASE_MESSAGE } from "@/lib/progression";

function LockIcon({ className = "size-3.5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function LockedCaseCard({ caseItem }) {
  const visual = caseVisual(caseItem.id);
  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerLockedFeedback = () => {
    setFeedbackVisible(true);
    setPulseCount((count) => count + 1);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setFeedbackVisible(false);
    }, 4500);
  };

  return (
    <article
      data-case-locked="true"
      data-case-id={caseItem.id}
      onClick={triggerLockedFeedback}
      className={`group relative flex cursor-not-allowed flex-col overflow-hidden rounded-sm border bg-surface/70 transition-[border-color,box-shadow,background-color] duration-300 ${
        feedbackVisible
          ? "border-accent/80 bg-surface/85 shadow-[0_0_0_1px_rgba(181,42,58,0.28)]"
          : "border-line hover:border-accent/45"
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left bg-accent/70 transition-transform duration-300 ${
          feedbackVisible ? "scale-x-100" : "scale-x-0"
        }`}
      />

      <div className="relative aspect-[16/10] overflow-hidden border-b border-line bg-background">
        <Image
          src={visual.src}
          alt={visual.alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="scale-[1.02] object-cover grayscale contrast-125 brightness-[0.28]"
        />
        <div className="bg-stripes absolute inset-0 opacity-75" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-background/65 to-background/40" />

        <div className="absolute top-3 left-3 flex items-center gap-2 rounded-sm border border-accent/40 bg-background/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] text-accent uppercase">
          <LockIcon className="size-3" />
          Locked file
        </div>

        <div className="absolute inset-0 flex items-center justify-center px-4">
          <div className="flex flex-col items-center gap-2 rounded-sm border border-accent/35 bg-background/85 px-4 py-3 text-center backdrop-blur-[2px]">
            <span className="flex size-9 items-center justify-center rounded-sm border border-accent/45 bg-primary/15 text-accent">
              <LockIcon className="size-4" />
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] text-foreground/90 uppercase">
              Classified /// Clearance required
            </span>
          </div>
        </div>

        <span className="absolute right-3 bottom-2 font-display text-6xl leading-none text-foreground/10">
          {String(caseItem.id).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs tracking-[0.2em] text-accent/80">
            {caseNumber(caseItem.id)}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            <LockIcon className="size-3 text-accent/80" />
            Locked
          </span>
        </div>

        <h3 className="display mt-3 text-4xl text-balance text-foreground/75">
          {caseItem.title}
        </h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-pretty text-muted/80">
          {caseItem.description}
        </p>

        <div
          className={`mt-5 rounded-sm border-l-2 px-3.5 py-2.5 text-xs leading-relaxed transition-colors duration-300 ${
            feedbackVisible
              ? "border-accent bg-primary/15 text-foreground"
              : "border-accent/55 bg-background/80 text-muted"
          }`}
        >
          {LOCKED_CASE_MESSAGE}
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            triggerLockedFeedback();
          }}
          aria-disabled="true"
          className="mt-5 inline-flex w-full cursor-not-allowed items-center justify-between rounded-sm border border-line bg-background/80 px-5 py-3 font-display text-lg leading-none tracking-wider text-muted uppercase transition-colors duration-200 hover:border-accent/50 hover:text-foreground"
        >
          <span className="flex items-center gap-2">
            <LockIcon className="size-4 text-accent/80" />
            Restricted Investigation
          </span>
          <span className="font-mono text-[11px] tracking-[0.2em] text-accent/85">
            Locked
          </span>
        </button>

        <div aria-live="polite" className="min-h-0">
          {feedbackVisible && (
            <p
              key={pulseCount}
              role="status"
              className="mt-3 animate-message font-mono text-[11px] leading-relaxed tracking-[0.06em] text-accent"
            >
              Access denied — Solve Case 01, 02, or 03 first to unlock this case.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
