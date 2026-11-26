"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, type Category, type Project } from "@/lib/projects";
import { ArrowIcon } from "@/components/bento/Tiles";

type Book = { label: string; title: string; cover: string; link: string };

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ext = (link?: string) => (link ? { href: link, target: "_blank", rel: "noreferrer" } : {});

/**
 * Page Projets : une fiche centrée avec des onglets intercalaires.
 * Dedans : le projet principal à la une, les autres en lignes ; les livres en couvertures.
 * L'onglet suit l'URL : /projets#livres ouvre directement les livres.
 */
export function ProjectsFolder({ projects, books }: { projects: Project[]; books: Book[] }) {
  const [cat, setCat] = useState<Category>("Serveurs");
  const list = projects.filter((p) => p.category === cat);

  useEffect(() => {
    const read = () => {
      const hit = CATEGORIES.find((c) => slug(c) === location.hash.slice(1));
      if (hit) setCat(hit);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const pick = (c: Category) => {
    setCat(c);
    history.replaceState(null, "", `#${slug(c)}`);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Tabs cat={cat} onChange={pick} />

      {/* la fiche : la tuile, collée sous l'onglet actif */}
      <div className="tile rounded-tl-none p-3 md:p-5">
        <div key={cat} className="animate-[fade-in_400ms_var(--ease-expo)]">
          {cat === "Livres" ? <Covers books={books} /> : <Featured list={list} />}
        </div>
      </div>

    </div>
  );
}

/** Onglets intercalaires : l'actif prend la couleur de la fiche et s'y raccorde. */
function Tabs({ cat, onChange }: { cat: Category; onChange: (c: Category) => void }) {
  return (
    <div role="tablist" aria-label="Catégories" className="no-scrollbar flex gap-1 overflow-x-auto">
      {CATEGORIES.map((c) => {
        const on = c === cat;
        return (
          <button
            key={c}
            role="tab"
            aria-selected={on}
            type="button"
            onClick={() => onChange(c)}
            className={`shrink-0 rounded-t-2xl px-4 pb-2.5 pt-3 text-sm font-medium transition-colors md:px-5 ${on ? "bg-surface text-craie" : "bg-white/[0.03] text-craie/45 hover:text-craie/80"}`}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}

const Out = ({ className = "" }: { className?: string }) => (
  <ArrowIcon external className={`size-4 shrink-0 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${className}`} />
);

/* ── À la une : le premier projet en grand, les autres en lignes ── */
function Featured({ list }: { list: Project[] }) {
  const [first, ...rest] = list;
  return (
    <>
      <a {...ext(first.link)} className="group relative block aspect-[16/10] overflow-hidden rounded-2xl bg-noir md:aspect-[21/9]">
        <img src={first.image} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.03]" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        <span className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 md:inset-x-7 md:bottom-6">
          <span>
            <span className="block text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-none tracking-[-0.05em] text-white">{first.title}</span>
            <span className="mt-2 block max-w-md text-[15px] leading-snug text-white/75">{first.description}</span>
          </span>
          {first.link && <Out className="mb-1 text-white/60 group-hover:text-white" />}
        </span>
      </a>
      <ul className="mt-2 divide-y divide-ligne px-2">
        {rest.map((p) => (
          <li key={p.title}>
            <a {...ext(p.link)} className="group flex items-center gap-4 py-4 md:gap-5">
              <span className="h-[4.5rem] w-28 shrink-0 overflow-hidden rounded-xl bg-noir md:h-24 md:w-40">
                <img src={p.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-105" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-semibold leading-tight tracking-[-0.025em] md:text-xl">{p.title}</span>
                <span className="mt-1 block text-[15px] leading-snug text-craie/60">{p.description}</span>
              </span>
              {p.link && <Out className="text-craie/30 group-hover:text-craie" />}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ── Livres : une grille de couvertures ── */
function Covers({ books }: { books: Book[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 p-1 sm:grid-cols-4 md:p-2">
      {books.map((b) => (
        <li key={b.label}>
          <a href={b.link} target="_blank" rel="noreferrer" className="group block" aria-label={`${b.title} sur FuzeShop`}>
            <span className="block overflow-hidden rounded-lg shadow-[0_18px_30px_rgba(0,0,0,.5)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-1.5">
              <img src={b.cover} alt={b.title} loading="lazy" className="aspect-[3/4] w-full object-cover" />
            </span>
            <span className="mt-2.5 block text-center text-sm font-medium text-craie/70 transition-colors group-hover:text-craie">{b.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
