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
    <article className="card-motion group relative flex flex-col overflow-hidden rounded-sm border border-line bg-surface hover:-translate-y-1.5 hover:scale-[1.018] hover:border-accent/80 hover:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.85),0_0_0_1px_rgba(181,42,58,0.22)] active:scale-[0.995]">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
      />

      <div className="relative aspect-[16/10] overflow-hidden border-b border-line">
        <Image
          src={visual.src}
          alt={visual.alt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover grayscale transition-[transform,scale,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-hover:grayscale-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-2 rounded-sm border border-transparent bg-background/80 px-2 py-1 font-mono text-[10px] tracking-[0.2em] text-foreground uppercase transition-[border-color,background-color] duration-300 group-hover:border-accent/40 group-hover:bg-background/95">
          <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
          Open file
        </div>

        <span className="absolute right-3 bottom-2 font-display text-6xl leading-none text-foreground/15 transition-[color,transform,translate] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:text-accent/30">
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
          className="btn btn-ghost mt-6 w-full justify-between group-hover:border-accent group-hover:bg-primary/15"
        >
          Begin Investigation
          <span
            aria-hidden="true"
            className="transition-[transform,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
          >
            {"->"}
          </span>
        </Link>
      </div>
    </article>
  );
}
