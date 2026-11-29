"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { DitherBars } from "@/components/fx/DitherBars";
import { compact, full } from "@/lib/format";

type Kind = "video" | "live" | "short";
type Metric = "views" | "hours";
type Mode = "cumul" | "chaines";
type Serie = { views: number[]; minutes: number[] };
export type YearChannel = { title: string; avatars: string[] } & Record<Kind, Serie>;

const KINDS: { id: Kind; label: string }[] = [
  { id: "video", label: "Vidéos" },
  { id: "live", label: "Lives" },
  { id: "short", label: "Shorts" },
];
/** les doublages refont des vidéos déjà comptées : écartés par défaut */
const OFF_BY_DEFAULT = ["Doublages"];

/** la mesure « heures » est comptée en minutes entières, convertie à l'affichage */
const hours = (min: number) => `${full(Math.round(min / 60))} h`;
const FORMAT: Record<Metric, (n: number) => string> = { views: compact, hours };
const LABEL: Record<Metric, string> = { views: "Vues cumulées par année", hours: "Heures publiées cumulées par année" };

const cumulate = (xs: number[]) => {
  let n = 0;
  return xs.map((x) => (n += x));
};
const add = (a: number[], b: number[]) => a.map((x, i) => x + b[i]);

/**
 * Tuile « Vues / Heures » de la page Chiffres.
 * Le titre choisit la mesure, l'interrupteur la vue (tout cumulé ou chaîne par chaîne),
 * et deux rangées de filtres choisissent les types de vidéos et les chaînes comptées.
 */
export function ViewsChart({ years, channels }: { years: number[]; channels: YearChannel[] }) {
  const [metric, setMetric] = useState<Metric>("views");
  const [mode, setMode] = useState<Mode>("cumul");
  const [kinds, setKinds] = useState<Set<Kind>>(() => new Set(["video", "live", "short"]));
  const [picked, setPicked] = useState<Set<string>>(() => new Set(channels.map((c) => c.title).filter((t) => !OFF_BY_DEFAULT.includes(t))));

  // série annuelle d'une chaîne pour la mesure et les types choisis
  const yearly = (c: YearChannel) => [...kinds].reduce((acc, k) => add(acc, c[k][metric === "hours" ? "minutes" : "views"]), years.map(() => 0));

  const rows = useMemo(
    () =>
      channels
        .map((c) => ({ ...c, yearly: yearly(c) }))
        .map((c) => ({ ...c, sum: c.yearly.reduce((a, b) => a + b, 0) }))
        .sort((a, b) => b.sum - a.sum),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [channels, metric, kinds],
  );
  const shown = rows.filter((c) => picked.has(c.title));
  const total = shown.reduce((acc, c) => add(acc, c.yearly), years.map(() => 0));
  const grand = total.reduce((a, b) => a + b, 0);
  const toData = (xs: number[]) => cumulate(xs).map((views, i) => ({ year: years[i], views }));

  // on garde toujours au moins un type et une chaîne
  const toggle = <T,>(set: Set<T>, v: T, apply: (s: Set<T>) => void) => {
    const next = new Set(set);
    if (next.has(v)) {
      if (next.size > 1) next.delete(v);
    } else next.add(v);
    apply(next);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        {/* le titre est le choix de la mesure */}
        <div role="tablist" aria-label="Mesure" className="flex items-baseline gap-4">
          {(["views", "hours"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={metric === m}
              onClick={() => setMetric(m)}
              className={`tile-title transition-colors ${metric === m ? "text-craie" : "text-craie/25 hover:text-craie/60"}`}
            >
              {m === "views" ? "Vues" : "Heures"}
            </button>
          ))}
        </div>
        <Switch mode={mode} onChange={setMode} />
      </div>

      {/* filtres : types, puis chaînes */}
      <div className="no-scrollbar -mx-6 mt-6 flex gap-1.5 overflow-x-auto px-6 md:mx-0 md:flex-wrap md:px-0">
        {KINDS.map((k) => (
          <Chip key={k.id} on={kinds.has(k.id)} onClick={() => toggle(kinds, k.id, setKinds)}>
            {k.label}
          </Chip>
        ))}
        <span aria-hidden className="mx-1.5 w-px shrink-0 self-stretch bg-white/[0.08]" />
        {rows.map((c) => (
          <Chip key={c.title} on={picked.has(c.title)} onClick={() => toggle(picked, c.title, setPicked)}>
            <span className="flex -space-x-1.5">
              {c.avatars.slice(0, 3).map((a) => (
                <img key={a} src={a} alt="" referrerPolicy="no-referrer" className="size-5 rounded-full ring-2 ring-surface" />
              ))}
            </span>
            {c.title}
          </Chip>
        ))}
      </div>

      <p className="tnum mt-8 text-[clamp(2.4rem,5vw,4rem)] font-bold leading-none tracking-[-0.05em]">{FORMAT[metric](grand)}</p>

      <div key={mode} className="mt-6 animate-[fade-in_400ms_var(--ease-expo)]">
        {mode === "cumul" ? (
          <DitherBars data={toData(total)} pixel={3} axis="all" accent="last" format={FORMAT[metric]} label={LABEL[metric]} className="h-56 md:h-72" />
        ) : (
          // les cartes s'étirent pour remplir la dernière rangée, quel que soit le nombre de chaînes
          <ul className="flex flex-wrap gap-2 sm:gap-3">
            {shown
              .filter((c) => c.sum > 0)
              .map((c) => (
                <li key={c.title} className="min-w-0 grow basis-[calc(50%-0.5rem)] rounded-2xl bg-white/[0.03] px-2.5 py-3 sm:p-4 lg:basis-[calc(25%-0.75rem)]">
                  <div className="flex items-center gap-1.5 sm:gap-2.5">
                    <span className="flex shrink-0 -space-x-2">
                      {c.avatars.slice(0, 3).map((a) => (
                        <img key={a} src={a} alt="" referrerPolicy="no-referrer" className="size-5 rounded-full ring-2 ring-surface sm:size-6" />
                      ))}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium tracking-[-0.01em] sm:text-sm sm:tracking-normal">{c.title}</span>
                    <span className="tnum text-sm font-bold tracking-[-0.03em] max-sm:hidden">{FORMAT[metric](c.sum)}</span>
                  </div>
                  {/* mobile : le chiffre passe sous le nom (le nom reste entier) */}
                  <span className="tnum mt-1 block text-sm font-bold tracking-[-0.03em] sm:hidden">{FORMAT[metric](c.sum)}</span>
                  <DitherBars data={toData(c.yearly)} pixel={2} axis="none" accent="last" format={FORMAT[metric]} label={`${c.title} : ${LABEL[metric].toLowerCase()}`} className="mt-3 h-12 sm:mt-4 sm:h-16" />
                </li>
              ))}
          </ul>
        )}
      </div>
    </>
  );
}

/** Filtre à bascule : allumé = compté. */
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-[color,background-color,opacity] ${
        on ? "bg-white/[0.08] text-craie" : "text-craie/35 hover:text-craie/70 [&_img]:opacity-40 [&_img]:grayscale"
      }`}
    >
      {children}
    </button>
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
    { id: "cumul", label: "Cumulé" },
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
