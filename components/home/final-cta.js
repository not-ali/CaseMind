import Image from "next/image";
import Link from "next/link";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-heading" className="relative overflow-hidden">
      <Image
        src="/images/case-street.png"
        alt=""
        fill
        sizes="100vw"
        className="object-cover opacity-30 grayscale"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />

      <div className="relative mx-auto max-w-7xl px-5 py-28 md:px-8 md:py-36">
        <p className="eyebrow">Incoming case /// Unassigned</p>
        <h2 id="final-cta-heading" className="display mt-5 max-w-3xl text-7xl text-balance md:text-9xl">
          The truth is waiting
        </h2>
        <p className="mt-6 max-w-md leading-relaxed text-muted">
          A file is open. The suspects are ready to talk. Someone is lying.
        </p>
        <Link href="/cases" className="btn btn-crimson mt-10 px-8 py-4 text-xl">
          Take the case
          <span aria-hidden="true">{"->"}</span>
        </Link>
      </div>

      <footer className="relative border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 font-mono text-[11px] tracking-[0.2em] text-muted uppercase md:px-8">
          <span>CaseMind /// Every detail matters</span>
          <span>File access restricted to registered detectives</span>
        </div>
      </footer>
    </section>
  );
}
