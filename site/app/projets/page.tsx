import type { Metadata } from "next";
import { BOOKS, CATEGORIES, projects, type Project } from "@/lib/projects";
import { PageHead } from "@/components/PageHead";
import { ArrowIcon } from "@/components/bento/Tiles";

export const metadata: Metadata = {
  title: "Projets",
  description:
    "Serveurs Minecraft, sociétés, livres et événements de Fuze III.",
};

const slug = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Place d'une tuile dans le bento de sa catégorie (grille de 4 colonnes sur desktop) :
 * le premier projet est la grande tuile, les autres se rangent autour selon leur nombre.
 */
function span(i: number, n: number) {
  if (n === 2) return "md:col-span-2 md:row-span-2";
  if (i === 0) return "md:col-span-2 md:row-span-2";
  return n === 3 ? "md:col-span-2" : "md:col-span-1";
}

/** Tuile projet : image pleine, rôle + titre ; la description apparaît au survol. */
function ProjectTile({ p, className }: { p: Project; className: string }) {
  const Tag = p.link ? "a" : "div";
  return (
    <Tag
      {...(p.link ? { href: p.link, target: "_blank", rel: "noreferrer" } : {})}
      className={`tile group block min-h-[240px] ${className}`}
    >
      {p.contain ? (
        // couverture de livre : posée en biais, se redresse au survol
        <span className="absolute bottom-6 right-6 top-16 flex w-[48%] items-center justify-end">
          <img
            src={p.image}
            alt=""
            loading="lazy"
            className="max-h-full w-auto rotate-[4deg] rounded-md shadow-[0_24px_40px_rgba(0,0,0,.6)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-0 group-hover:scale-[1.03]"
          />
        </span>
      ) : (
        <>
          <img
            src={p.image}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            // harmonisées au repos (moins de patchwork de couleurs), vraies couleurs au survol
            className="absolute inset-0 h-full w-full object-cover brightness-[0.8] saturate-[0.7] transition-[transform,filter] duration-1000 ease-[var(--ease-expo)] group-hover:scale-[1.04] group-hover:brightness-100 group-hover:saturate-100"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
        </>
      )}

      <div
        className={`absolute bottom-5 left-5 ${p.contain ? "right-[55%]" : "right-5"}`}
      >
        <p className="meta !text-white/70">{p.role}</p>
        <h3 className="tile-title mt-1 text-white">{p.title}</h3>
        {/* description : révélée au survol (desktop) */}
        <p className="grid grid-rows-[0fr] text-[15px] leading-snug text-white/80 opacity-0 transition-all duration-500 ease-[var(--ease-expo)] group-hover:mt-2 group-hover:grid-rows-[1fr] group-hover:opacity-100">
          <span className="overflow-hidden">{p.description}</span>
        </p>
      </div>

      {p.link && (
        <span
          aria-hidden
          className="tile-arrow !bg-black/40 text-white backdrop-blur group-hover:!bg-craie group-hover:!text-noir"
        >
          <ArrowIcon external />
        </span>
      )}
    </Tag>
  );
}

/**
 * Étagère « Livres » : un livre par couverture (les 7 tomes, puis le roman), chacun vers sa page FuzeShop.
 * Couvertures légèrement de biais, qui se redressent et montent au survol.
 */
function Bookshelf() {
  const tilt = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
  return (
    <ul className="bento grid grid-cols-4 gap-x-4 gap-y-7 md:grid-cols-8 md:gap-x-6">
      {BOOKS.map((b, i) => (
        <li key={b.label}>
          <a
            href={b.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`${b.title} sur FuzeShop`}
            className="group block"
          >
            <span
              className={`block overflow-hidden rounded-md shadow-[0_18px_30px_rgba(0,0,0,.55)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-2 group-hover:rotate-0 group-hover:scale-[1.04] ${tilt[i % tilt.length]}`}
            >
              <img
                src={b.cover}
                alt={b.title}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover"
              />
            </span>
            <span className="meta mt-3 block text-center transition-colors group-hover:!text-craie">
              {b.label}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ProjetsPage() {
  return (
    <div className="px-4 pb-24 md:px-6">
      <PageHead title="Projets" />

      {/* Raccourcis vers les catégories */}
      <nav
        aria-label="Catégories"
        className="no-scrollbar -mx-1 mb-10 flex gap-1.5 overflow-x-auto px-1 py-1"
      >
        {CATEGORIES.map((c) => (
          <a
            key={c}
            href={`#${slug(c)}`}
            className="shrink-0 rounded-full bg-surface/90 px-4 py-2 text-sm font-medium backdrop-blur transition-colors hover:bg-craie hover:text-noir"
          >
            {c}
          </a>
        ))}
      </nav>

      <div className="grid gap-20">
        {CATEGORIES.map((c) => {
          const list = projects.filter((p) => p.category === c);
          return (
            <section key={c} id={slug(c)} className="scroll-mt-36">
              <h2 className="tile-title mb-6">{c}</h2>
              {c === "Livres" ? (
                <Bookshelf />
              ) : (
                <ul className="bento grid grid-cols-1 gap-4 sm:grid-cols-2 md:auto-rows-[230px] md:grid-cols-4 md:gap-6">
                  {list.map((p, i) => (
                    <li
                      key={p.title}
                      className={`flex ${i === 0 ? "sm:col-span-2" : ""} ${span(i, list.length)}`}
                    >
                      <ProjectTile p={p} className="w-full" />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
