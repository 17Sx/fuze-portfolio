"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { DitherBars } from "@/components/fx/DitherBars";
import { compact } from "@/lib/format";

type Channel = { title: string; avatar: string; views: number[] };
type Mode = "cumul" | "chaines";

/** Somme cumulée d'une série annuelle. */
const cumulate = (xs: number[]) => {
  let n = 0;
  return xs.map((x) => (n += x));
};

/**
 * Tuile « Vues » de la page Chiffres, deux vues avec un interrupteur :
 * - Cumulées : toutes les chaînes, vues cumulées année après année (la courbe ne fait que monter) ;
 * - Par chaîne : un petit graphique cumulé par chaîne, côte à côte (on voit qui fait la croissance).
 */
export function ViewsChart({ years, total, channels }: { years: number[]; total: number[]; channels: Channel[] }) {
  const [mode, setMode] = useState<Mode>("cumul");
  const series = (vals: number[]) => cumulate(vals).map((views, i) => ({ year: years[i], views }));
  const sorted = [...channels].sort((a, b) => b.views.reduce((x, y) => x + y, 0) - a.views.reduce((x, y) => x + y, 0));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="tile-title">Vues</h2>
        <Switch mode={mode} onChange={setMode} />
      </div>

      <div key={mode} className="mt-8 animate-[fade-in_400ms_var(--ease-expo)]">
        {mode === "cumul" ? (
          <DitherBars data={series(total)} pixel={3} axis="all" accent="last" className="h-56 md:h-72" />
        ) : (
          <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {sorted.map((c, i) => (
              // la chaîne principale prend deux cases : la grille de 7 tombe juste
              <li key={c.title} className={`rounded-2xl bg-white/[0.03] px-2.5 py-3 sm:p-4 ${i === 0 ? "col-span-2" : ""}`}>
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  <img src={c.avatar} alt="" referrerPolicy="no-referrer" className="size-5 shrink-0 rounded-full sm:size-6" />
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium tracking-[-0.01em] sm:text-sm sm:tracking-normal">{c.title}</span>
                  <span className="tnum text-sm font-bold tracking-[-0.03em] max-sm:hidden">{compact(c.views.reduce((x, y) => x + y, 0))}</span>
                </div>
                {/* mobile : le chiffre passe sous le nom (le nom reste entier) */}
                <span className="tnum mt-1 block text-sm font-bold tracking-[-0.03em] sm:hidden">{compact(c.views.reduce((x, y) => x + y, 0))}</span>
                <DitherBars data={series(c.views)} pixel={2} axis="none" accent="last" className="mt-3 h-12 sm:mt-4 sm:h-16" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

/** Interrupteur « Cumulées / Par chaîne » : la pastille glisse sous l'option active. */
function Switch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const refs = useRef<Record<Mode, HTMLButtonElement | null>>({ cumul: null, chaines: null });
  const [pill, setPill] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const el = refs.current[mode];
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [mode]);
  const OPTS: { id: Mode; label: string }[] = [
    { id: "cumul", label: "Cumulées" },
    { id: "chaines", label: "Par chaîne" },
  ];
  return (
    <div role="tablist" aria-label="Affichage" className="relative inline-flex rounded-full bg-white/[0.05] p-1">
      <span aria-hidden className="absolute inset-y-1 rounded-full bg-craie transition-all duration-500 ease-[var(--ease-spring)]" style={{ left: pill.left, width: pill.width }} />
      {OPTS.map((o) => (
        <button
          key={o.id}
          ref={(el) => {
            refs.current[o.id] = el;
          }}
          role="tab"
          aria-selected={mode === o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={`relative z-10 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${mode === o.id ? "text-noir" : "text-craie/60 hover:text-craie"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
