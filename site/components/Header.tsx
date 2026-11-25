"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV = [
  { href: "/videos", label: "Vidéos" },
  { href: "/projets", label: "Projets" },
  { href: "/stats", label: "Chiffres" },
];
const CONTACT = "mailto:fuzeiii@blockmedia.fr";

/** Logo officiel (le F de la chaîne), extrait de l'avatar YouTube. */
export function Logotype({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center ${className}`}>
      <img src="/img/logo-f.png" alt="" className="h-7 w-auto transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110" />
      <span className="sr-only">Fuze III</span>
    </span>
  );
}

/**
 * Barre flottante, alignée sur la grille bento.
 * - une pastille glisse sous le lien survolé (et reste sous la page active) ;
 * - la barre se cache quand on descend, revient dès qu'on remonte.
 */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const links = useRef<Record<string, HTMLAnchorElement | null>>({});
  const nav = useRef<HTMLDivElement>(null);

  // Cache au défilement vers le bas, réapparaît vers le haut
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setHidden(y > 120 && y > last);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // Position de la pastille : lien survolé, sinon page active
  const target = hover ?? NAV.find((n) => pathname.startsWith(n.href))?.href ?? null;
  useEffect(() => {
    const el = target ? links.current[target] : null;
    if (el && nav.current) setPill({ left: el.offsetLeft, width: el.offsetWidth });
    else setPill(null);
  }, [target]);

  return (
    <header className={`fixed inset-x-0 top-3 z-50 px-4 transition-transform duration-500 ease-[var(--ease-expo)] md:px-6 ${hidden && !open ? "-translate-y-[140%]" : ""}`}>
      <div className="rounded-[22px] bg-surface/80 shadow-[0_10px_40px_-10px_rgba(0,0,0,.6)] ring-1 ring-white/[0.06] backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between pl-5 pr-2">
          <Link href="/" aria-label="Fuze III, accueil" className="group">
            <Logotype />
          </Link>

          <nav className="hidden items-center gap-2 md:flex" aria-label="Navigation principale">
            <div ref={nav} className="relative flex items-center" onPointerLeave={() => setHover(null)}>
              <span
                aria-hidden
                className={`absolute inset-y-0 rounded-full bg-white/[0.08] transition-all duration-500 ease-[var(--ease-spring)] ${pill ? "opacity-100" : "opacity-0"}`}
                style={pill ? { left: pill.left, width: pill.width } : undefined}
              />
              {NAV.map((n) => {
                const active = pathname.startsWith(n.href);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    ref={(el) => {
                      links.current[n.href] = el;
                    }}
                    onPointerEnter={() => setHover(n.href)}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors ${active || hover === n.href ? "text-craie" : "text-craie/60"}`}
                  >
                    {n.label}
                  </Link>
                );
              })}
            </div>
            <a href={CONTACT} className="group/c ml-1 flex items-center gap-2 rounded-full bg-craie py-2 pl-4 pr-3 text-sm font-medium text-noir transition-transform duration-300 ease-[var(--ease-spring)] hover:scale-[1.03] active:scale-[.97]">
              Contact
              <svg viewBox="0 0 16 16" className="size-3.5 transition-transform duration-300 group-hover/c:-translate-y-0.5 group-hover/c:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M5 11 11 5M6 5h5v5" />
              </svg>
            </a>
          </nav>

          <button
            type="button"
            className="flex size-10 items-center justify-center rounded-full bg-white/[0.06] md:hidden"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-3 w-4">
              <span className={`absolute left-0 top-0 h-0.5 w-4 rounded bg-craie transition-transform duration-300 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
              <span className={`absolute bottom-0 left-0 h-0.5 w-4 rounded bg-craie transition-transform duration-300 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>

        {open && (
          <nav id="menu" className="grid gap-1 px-2 pb-2 md:hidden" aria-label="Navigation mobile">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="flex items-center justify-between rounded-2xl bg-white/[0.04] px-4 py-3.5 text-lg font-semibold tracking-[-0.02em]">
                {n.label}
                <span className="text-gris">→</span>
              </Link>
            ))}
            <a href={CONTACT} className="mt-1 rounded-2xl bg-craie px-4 py-3.5 text-lg font-semibold tracking-[-0.02em] text-noir">
              Contact ↗
            </a>
          </nav>
        )}
      </div>
    </header>
  );
}
