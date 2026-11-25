"use client";

import { useEffect, useState } from "react";
import { CountPill, LinkTile } from "./Tiles";

/** Couvertures de la pile (Paladium a déjà sa propre tuile) */
const COVERS = ["/img/bd/7.jpg", "/img/recube.webp", "/img/fuzeshop.webp", "/img/pokeisland.jpg", "/img/sandblock.webp"];
const VISIBLE = 3;
const TILT = [-5, 4, 11];

/**
 * Carte vers /projets : une pile de couvertures carrées qui se rebat toute seule
 * (la carte du dessus repart derrière), et s'éventaille au survol.
 */
export function ProjectsCard({ count, className = "" }: { count: number; className?: string }) {
  const [top, setTop] = useState(0);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setTop((t) => (t + 1) % COVERS.length), 2800);
    return () => clearInterval(id);
  }, []);

  return (
    <LinkTile href="/projets" label="Voir tous les projets" className={`flex flex-col justify-between gap-4 p-5 ${className}`}>
      {/* --fan : 0 au repos, 1 au survol de la tuile */}
      <div aria-hidden className="relative min-h-0 flex-1 [--fan:0] group-hover:[--fan:1]">
        {COVERS.map((src, k) => {
          const p = (k - top + COVERS.length) % COVERS.length; // 0 = dessus
          const shown = p < VISIBLE;
          const q = Math.min(p, VISIBLE - 1);
          return (
            <span
              key={src}
              className="absolute left-0 top-1 aspect-square h-full max-h-28 overflow-hidden rounded-xl bg-noir shadow-[0_14px_28px_rgba(0,0,0,.55)] ring-1 ring-white/10 transition-[transform,opacity] duration-700 ease-[var(--ease-expo)]"
              style={{
                zIndex: COVERS.length - p,
                opacity: shown ? 1 : 0,
                transformOrigin: "50% 100%",
                transform: `translateX(calc(${q * 22}% + var(--fan) * ${q * 26}%)) rotate(calc(${TILT[q]}deg + var(--fan) * ${q * 3}deg)) scale(${shown ? 1 - q * 0.06 : 0.8})`,
              }}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </span>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <p className="tile-title !text-xl">Projets</p>
        <CountPill n={count} />
      </div>
    </LinkTile>
  );
}
