"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, type Category, type Project } from "@/lib/projects";
import { ArrowIcon } from "@/components/bento/Tiles";

type Book = { label: string; title: string; cover: string; link: string };

/** Une ligne de la liste, commune aux projets et aux livres. */
type Row = { key: string; title: string; image: string; portrait?: boolean; text?: string; link?: string };

const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const toRows = (c: Category, projects: Project[], books: Book[]): Row[] =>
  c === "Livres"
    ? books.map((b) => ({ key: b.label, title: b.title, image: b.cover, portrait: true, link: b.link }))
    : projects
        .filter((p) => p.category === c)
        .map((p) => ({ key: p.title, title: p.title, image: p.image, text: p.description, link: p.link }));

/**
 * Page Projets, version « classeur » : une fiche centrée avec des onglets intercalaires,
 * puis une ligne par projet : vignette, nom, une phrase, une flèche. Rien d'autre.
 * L'onglet suit l'URL : /projets#livres ouvre directement les livres.
 */
export function ProjectsFolder({ projects, books }: { projects: Project[]; books: Book[] }) {
  const [cat, setCat] = useState<Category>("Serveurs");
  const rows = toRows(cat, projects, books);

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
    <div className="mx-auto max-w-3xl">
      <Tabs cat={cat} onChange={pick} />

      {/* la fiche : la tuile, collée sous l'onglet actif */}
      <div className="tile rounded-tl-none">
        <ul key={cat} className="animate-[fade-in_400ms_var(--ease-expo)] divide-y divide-ligne px-4 md:px-6">
          {rows.map((r) => (
            <li key={r.key}>
              <ProjectRow r={r} />
            </li>
          ))}
        </ul>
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

/** Une ligne : vignette, nom, une phrase, flèche. */
function ProjectRow({ r }: { r: Row }) {
  const Tag = r.link ? "a" : "div";
  return (
    <Tag {...(r.link ? { href: r.link, target: "_blank", rel: "noreferrer" } : {})} className="group flex items-center gap-4 py-5 md:gap-6">
      <span className={`shrink-0 overflow-hidden rounded-xl bg-noir ${r.portrait ? "h-24 w-[4.5rem] md:h-28 md:w-[5.25rem]" : "h-16 w-24 md:h-24 md:w-36"}`}>
        <img src={r.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-105" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold leading-tight tracking-[-0.025em] md:text-xl">{r.title}</span>
        {r.text && <span className="mt-1 block text-[15px] leading-snug text-craie/60">{r.text}</span>}
      </span>

      {r.link && <ArrowIcon external className="size-4 shrink-0 text-craie/30 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-craie" />}
    </Tag>
  );
}
