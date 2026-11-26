"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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

const Arrow = () => (
  <svg viewBox="0 0 16 16" className="size-3 transition-transform duration-300 group-hover/c:-translate-y-0.5 group-hover/c:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
);

/**
 * Header : une petite pilule centrée qui ne prend que la place nécessaire
 * (logo · liens · Contact). Se cache quand on descend, revient dès qu'on remonte.
 * Sur mobile : logo + menu, qui ouvre la liste des pages en grand.
 */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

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

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <header className={`fixed inset-x-0 top-3 z-50 px-4 transition-transform duration-500 ease-[var(--ease-expo)] ${hidden && !open ? "-translate-y-[140%]" : ""}`}>
      <div className="mx-auto flex h-12 w-fit max-w-full items-center gap-1 rounded-full bg-surface/85 pl-4 pr-1.5 ring-1 ring-white/[0.06] backdrop-blur-xl max-md:w-full max-md:justify-between">
        <Link href="/" aria-label="Fuze III, accueil" className="group">
          <Logotype />
        </Link>

        <span className="mx-2 hidden h-4 w-px bg-ligne md:block" />

        <nav aria-label="Navigation principale" className="hidden items-center md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={`px-3 py-2 text-sm font-medium transition-colors ${isActive(n.href) ? "text-craie" : "text-craie/50 hover:text-craie"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <a href={CONTACT} className="group/c ml-1 hidden items-center gap-1.5 rounded-full bg-craie px-3.5 py-1.5 text-sm font-medium text-noir md:flex">
          Contact <Arrow />
        </a>

        <button
          type="button"
          className="flex size-10 items-center justify-center rounded-full md:hidden"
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
        <nav id="menu" aria-label="Menu" className="mt-2 rounded-[22px] bg-surface/95 p-2 ring-1 ring-white/[0.06] backdrop-blur-xl md:hidden">
          {[...NAV, { href: CONTACT, label: "Contact" }].map((n) => (
            <a
              key={n.href}
              href={n.href}
              className={`block rounded-2xl px-4 py-3 text-2xl font-bold tracking-[-0.04em] transition-colors ${n.href !== CONTACT && isActive(n.href) ? "text-craie" : "text-craie/60"}`}
            >
              {n.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
