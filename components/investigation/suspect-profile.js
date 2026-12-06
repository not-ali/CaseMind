export function SuspectProfile({ suspect }) {
  return (
    <div className="mt-6 rounded-xl border border-neutral-800 bg-black p-5">
      <p className="text-sm uppercase tracking-widest text-neutral-500">
        Profile
      </p>

      <p className="mt-3 leading-7 text-neutral-300">
        {suspect.description || "No profile has been written for this suspect yet."}
      </p>

      {suspect.background && (
        <>
          <h3 className="mt-5 text-sm font-medium text-neutral-400">
            Background
          </h3>

          <p className="mt-2 leading-7 text-neutral-400">{suspect.background}</p>
        </>
      )}
    </div>
  );
}
