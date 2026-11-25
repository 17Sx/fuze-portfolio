import Link from "next/link";
import type { ReactNode } from "react";

/** Flèche de coin : SVG centré optiquement (les glyphes « → ↗ » ne le sont pas). */
export function ArrowIcon({ external = false, className = "size-4" }: { external?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {external ? <path d="M5 11 11 5M6 5h5v5" /> : <path d="M3 8h10M9 4l4 4-4 4" />}
    </svg>
  );
}

export function Arrow({ external = false, className = "" }: { external?: boolean; className?: string }) {
  return (
    <span aria-hidden className={`tile-arrow ${className}`}>
      <ArrowIcon external={external} />
    </span>
  );
}

/** Tuile-lien générique (interne → Link, externe → a). */
export function LinkTile({ href, className = "", children, label }: { href: string; className?: string; children: ReactNode; label?: string }) {
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const cls = `tile group block ${className}`;
  return external ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls} aria-label={label}>
      {children}
      <Arrow external />
    </a>
  ) : (
    <Link href={href} className={cls} aria-label={label}>
      {children}
      <Arrow />
    </Link>
  );
}

/** Compteur en pastille, à côté d'un titre de tuile (s'allume au survol de la tuile). */
export function CountPill({ n }: { n: number }) {
  return (
    <span className="tnum rounded-full bg-white/10 px-2.5 py-0.5 text-sm font-semibold text-craie transition-colors duration-300 group-hover:bg-craie group-hover:text-noir">
      {n.toLocaleString("fr-FR")}
    </span>
  );
}

/** Trois miniatures empilées, qui s'éventaillent au survol de la tuile. */
export function ThumbStack({ thumbs, className = "w-[48%]" }: { thumbs: string[]; className?: string }) {
  const pos = [
    "rotate-[-7deg] group-hover:-translate-x-[42%] group-hover:rotate-[-12deg]",
    "rotate-[4deg] group-hover:-translate-y-[6%] group-hover:rotate-[0deg]",
    "rotate-[-1deg] group-hover:translate-x-[42%] group-hover:rotate-[10deg]",
  ];
  return (
    <div className={`relative mx-auto aspect-video ${className}`}>
      {thumbs.slice(0, 3).map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full rounded-lg object-cover shadow-[0_18px_30px_rgba(0,0,0,.55)] transition-transform duration-500 ease-[var(--ease-spring)] ${pos[i]}`}
          style={{ zIndex: i }}
        />
      ))}
    </div>
  );
}

/** Un chiffre, remplacé par un autre au survol (glisse vers le haut). */
export function FlipStat({ a, b }: { a: [string, string]; b: [string, string] }) {
  return (
    <div className="relative h-[4.6rem] overflow-hidden">
      {[a, b].map(([n, l], i) => (
        <div key={l} className={`absolute inset-0 transition-transform duration-500 ease-[var(--ease-expo)] ${i ? "translate-y-full group-hover:translate-y-0" : "group-hover:-translate-y-full"}`}>
          <p className="tnum text-5xl font-bold tracking-[-0.05em]">{n}</p>
          <p className="meta mt-1">{l}</p>
        </div>
      ))}
    </div>
  );
}

/** Mini graphique : vues par année, l'année record en rouge. Purement visuel (le détail est sur /stats). */
export function YearBars({ years, className = "" }: { years: { year: number; views: number }[]; className?: string }) {
  const max = Math.max(...years.map((y) => y.views));
  return (
    <div aria-hidden className={`flex items-end gap-[3px] ${className}`}>
      {years.map((y, i) => (
        <span
          key={y.year}
          className={`flex-1 rounded-t-[3px] transition-[height,background-color] duration-700 ease-[var(--ease-expo)] ${y.views === max ? "bg-rouge" : "bg-white/15 group-hover:bg-white/30"}`}
          style={{ height: `${Math.max(3, (y.views / max) * 100)}%`, transitionDelay: `${i * 25}ms` }}
        />
      ))}
    </div>
  );
}
