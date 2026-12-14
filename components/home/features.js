const FEATURES = [
  { code: "EV", title: "Evidence discovery", body: "Every case hides physical clues. Examine them one by one and track what you have seen." },
  { code: "AI", title: "AI interrogation", body: "Suspects answer in character, powered by Gemini. Push them and watch for slips." },
  { code: "BD", title: "Evidence board", body: "Drag examined items onto your wall and connect them. Your board saves as you work." },
  { code: "SP", title: "Suspect profiles", body: "Read each suspect's role, profile, and background before you start asking questions." },
  { code: "AC", title: "Case solving", body: "Name the culprit and back it up with reasoning. Wrong calls are recorded too." },
  { code: "HS", title: "High scores", body: "Correct solves and solve times put you on the board against other detectives." },
];

export function Features() {
  return (
    <section aria-labelledby="features-heading" className="border-b border-line">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-24 md:px-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <p className="eyebrow">Field equipment</p>
          <h2 id="features-heading" className="display mt-4 text-6xl text-balance md:text-7xl">
            Your investigation toolkit
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-muted">
            Everything a detective needs to work a case from first clue to final accusation.
          </p>
        </div>

        <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
          {FEATURES.map((feature) => (
            <li key={feature.code} className="border-t border-line pt-6">
              <span className="inline-flex size-9 items-center justify-center rounded-sm border border-primary font-mono text-xs text-accent">
                {feature.code}
              </span>
              <h3 className="display mt-5 text-3xl">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{feature.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
