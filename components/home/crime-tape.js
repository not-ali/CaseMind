const TAPE_TEXT =
  "/// DO NOT CROSS /// CRIME SCENE /// CONTACT AUTHORITIES /// EVIDENCE UNDER REVIEW ";

export function CrimeTape({ className = "" }) {
  const repeated = TAPE_TEXT.repeat(6);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute overflow-hidden border-y border-accent/40 bg-primary/25 py-2 backdrop-blur-[1px] ${className}`}
    >
      <div className="flex w-max animate-tape whitespace-nowrap font-mono text-[11px] tracking-[0.3em] text-accent">
        <span>{repeated}</span>
        <span>{repeated}</span>
      </div>
    </div>
  );
}
