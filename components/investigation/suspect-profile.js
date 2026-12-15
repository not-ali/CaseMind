export function SuspectProfile({ suspect }) {
  return (
    <div className="mt-6 animate-slide-left rounded-sm border border-line bg-background p-5 transition-colors duration-200 [animation-delay:60ms] hover:border-muted/40">
      <p className="label-mono">Profile</p>

      <p className="mt-3 leading-relaxed text-foreground/85">
        {suspect.description || "No profile has been written for this suspect yet."}
      </p>

      {suspect.background && (
        <>
          <h3 className="label-mono mt-5">Background</h3>

          <p className="mt-2 leading-relaxed text-muted">{suspect.background}</p>
        </>
      )}
    </div>
  );
}
