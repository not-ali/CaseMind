import Image from "next/image";

export function AuthShell({ eyebrow, title, subtitle, children }) {
  return (
    <main className="grid flex-1 overflow-x-clip lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-line lg:block">
        <Image
          src="/images/case-interrogation.png"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-50 grayscale motion-safe:animate-slow-drift"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/20" />
        <div className="absolute inset-x-0 bottom-0 p-12">
          <p className="eyebrow animate-slide-left">CaseMind detective agency</p>
          <p className="display mt-5 animate-hero-title text-8xl [animation-delay:80ms]">
            Every clue
            <br />
            matters
          </p>
        </div>
      </div>

      <div className="bg-stripes flex items-center justify-center px-5 py-14">
        <section className="w-full max-w-md animate-dossier">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display mt-5 text-6xl md:text-7xl">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{subtitle}</p>
          {children}
        </section>
      </div>
    </main>
  );
}
