import Image from "next/image";
import Link from "next/link";

const CASE_VISUALS = [
  { src: "/images/case-desk.png", alt: "Detective desk covered in crime scene photographs" },
  { src: "/images/case-street.png", alt: "Rain-soaked alley sealed with police tape at night" },
  { src: "/images/case-interrogation.png", alt: "Dim interrogation room with a single hanging lamp" },
];

export function caseNumber(id) {
  return `CM-${String(id).padStart(2, "0")}`;
}

export function caseVisual(id) {
  const index = Math.abs(Number(id) || 0) % CASE_VISUALS.length;
  return CASE_VISUALS[index];
}

export function CaseCard({ caseItem }) {
  const visual = caseVisual(caseItem.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-line bg-surface transition-colors duration-300 hover:border-primary">
      <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
        <Image
          src={visual.src}
          alt={visual.alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-2 rounded-sm bg-background/80 px-2 py-1 font-mono text-[10px] tracking-[0.2em] text-foreground uppercase">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          Open file
        </div>

        <span className="absolute right-3 bottom-2 font-display text-6xl leading-none text-foreground/15">
          {String(caseItem.id).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs tracking-[0.2em] text-accent">
            {caseNumber(caseItem.id)}
          </span>
          <span className="label-mono">Classified</span>
        </div>

        <h3 className="display mt-3 text-4xl text-balance">{caseItem.title}</h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-pretty text-muted">
          {caseItem.description}
        </p>

        <Link
          href={`/investigate?case=${caseItem.id}`}
          className="btn btn-ghost mt-6 w-full justify-between group-hover:border-accent"
        >
          Begin Investigation
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            {"->"}
          </span>
        </Link>
      </div>
    </article>
  );
}
