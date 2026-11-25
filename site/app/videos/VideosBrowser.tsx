"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Video } from "@/lib/data";
import { VideoCard } from "@/components/VideoCard";
import { VideoTile } from "@/components/bento/VideoTile";
import { compact, duration } from "@/lib/format";

type Pair = { latest: Video[]; top: Video[] };

export type ChannelVideos = {
  slug: string;
  title: string;
  handle: string;
  avatar: string;
  banner: string | null;
  subscribers: number;
  videos: Pair;
  shorts: Pair;
};

type Sort = "latest" | "top";

/**
 * Vidéos, chaîne par chaîne.
 * - En haut : les avatars des chaînes (anneau rouge sur la chaîne choisie, mémorisée dans l'URL : #fiouze).
 * - Chaîne avec des vidéos : la dernière en grand (lecture dans la tuile) + la tuile de la chaîne,
 *   la grille des vidéos, puis une rangée de shorts.
 * - Chaîne surtout shorts (Fuze Shorts) : la tuile de la chaîne, les shorts, puis ses quelques vidéos.
 * Un seul interrupteur « Dernières / Les plus vues » pour toute la chaîne.
 */
export function VideosBrowser({ channels }: { channels: ChannelVideos[] }) {
  const [slug, setSlug] = useState(channels[0].slug);
  const [sort, setSort] = useState<Sort>("latest");
  const ch = channels.find((c) => c.slug === slug) ?? channels[0];

  // chaîne depuis l'URL (#fiouze), et retour arrière du navigateur
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (channels.some((c) => c.slug === h)) setSlug(h);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [channels]);

  const pick = (s: string) => {
    setSlug(s);
    setSort("latest");
    history.replaceState(null, "", `#${s}`);
  };

  // assez de vidéos pour en mettre une en avant ? (sinon c'est une chaîne de shorts)
  const videoFirst = ch.videos.latest.length >= 4;
  const [featured, ...rest] = ch.videos.latest;
  const videos = videoFirst ? (sort === "latest" ? rest : ch.videos.top) : ch.videos[sort];
  const shorts = ch.shorts[sort];

  const videoGrid = videos.length > 0 && (
    <Section key="v" title={videoFirst ? undefined : "Vidéos"} sort={sort}>
      <ul className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {videos.map((v) => (
          <li key={v.id}>
            <VideoCard v={v} />
          </li>
        ))}
      </ul>
    </Section>
  );
  const shortsGrid = shorts.length > 0 && (
    <Section key="s" title={videoFirst ? "Shorts" : undefined} sort={sort}>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {shorts.map((v) => (
          <li key={v.id}>
            <ShortCard v={v} />
          </li>
        ))}
      </ul>
    </Section>
  );

  return (
    <>
      {/* ── Les chaînes ─────────────────────────────────────────── */}
      <nav aria-label="Chaînes" className="no-scrollbar -mx-4 mb-8 flex gap-5 overflow-x-auto px-4 pb-2 pt-1 md:mx-0 md:gap-7 md:px-0">
        {channels.map((c) => {
          const on = c.slug === ch.slug;
          return (
            <button key={c.slug} type="button" onClick={() => pick(c.slug)} aria-pressed={on} className="group flex shrink-0 flex-col items-center gap-2.5">
              <span className={`rounded-full p-[3px] transition-[box-shadow,transform] duration-300 ease-[var(--ease-spring)] group-hover:-translate-y-0.5 ${on ? "shadow-[0_0_0_2px_var(--color-rouge)]" : "shadow-[0_0_0_2px_transparent]"}`}>
                <img src={c.avatar} alt="" referrerPolicy="no-referrer" className={`size-14 rounded-full transition-opacity md:size-16 ${on ? "" : "opacity-60 group-hover:opacity-100"}`} />
              </span>
              <span className={`whitespace-nowrap text-sm font-medium transition-colors ${on ? "text-craie" : "text-gris group-hover:text-craie"}`}>{c.title}</span>
            </button>
          );
        })}
      </nav>

      <div key={ch.slug} className="bento grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* ── Dernière vidéo, lisible dans la tuile ─────────────── */}
        {videoFirst && featured && (
          <VideoTile
            id={featured.id}
            title={featured.title}
            thumbnail={featured.thumbnail}
            ago=""
            duration={duration(featured.durationSec)}
            views={compact(featured.views)}
            label="Dernière vidéo"
            bare
            className="md:col-span-2 md:min-h-[400px]"
          />
        )}

        {/* ── La chaîne ─────────────────────────────────────────── */}
        <section className={`tile flex min-h-[190px] flex-col justify-end md:min-h-[260px] ${videoFirst ? "" : "md:col-span-3 md:min-h-[220px]"}`}>
          {ch.banner ? (
            // bannière recadrée sur sa bande visible (paramètre « fcrop64 » de YouTube)
            <img src={`${ch.banner}=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj`} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover opacity-70" />
          ) : (
            <img src={ch.avatar} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl" />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-surface via-surface/70 to-transparent" />
          <div className="relative flex flex-wrap items-end justify-between gap-4 p-6">
            <div className="flex items-center gap-4">
              <img src={ch.avatar} alt="" referrerPolicy="no-referrer" className="size-16 rounded-full ring-4 ring-surface" />
              <div>
                <p className="tile-title">{ch.title}</p>
                <p className="tnum mt-1 text-lg font-bold tracking-[-0.03em]">
                  {compact(ch.subscribers)} <span className="meta">abonnés</span>
                </p>
              </div>
            </div>
            <a
              href={`https://www.youtube.com/${ch.handle}?sub_confirmation=1`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-rouge px-5 py-2.5 text-sm font-medium text-white transition-transform duration-300 ease-[var(--ease-spring)] hover:scale-105 active:scale-[.97]"
            >
              S&apos;abonner
            </a>
          </div>
        </section>

        {/* ── Tri, puis vidéos et shorts (l'ordre dépend de la chaîne) ── */}
        <div className="mt-6 md:col-span-3">
          <SortSwitch sort={sort} onChange={setSort} />
          <div className="grid gap-14">{videoFirst ? [videoGrid, shortsGrid] : [shortsGrid, videoGrid]}</div>
        </div>
      </div>
    </>
  );
}

/** Bloc d'une grille, avec un titre seulement quand il y a deux blocs à distinguer. */
function Section({ title, sort, children }: { title?: string; sort: Sort; children: React.ReactNode }) {
  return (
    <section>
      {title && <h2 className="tile-title mb-5">{title}</h2>}
      <div key={sort} className="animate-[fade-in_500ms_var(--ease-expo)]">
        {children}
      </div>
    </section>
  );
}

/** Short : miniature verticale, titre posé dessus. */
function ShortCard({ v }: { v: Video }) {
  return (
    <a href={v.url} target="_blank" rel="noreferrer" className="group block">
      <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-surface">
        {v.thumbnail && <img src={v.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105" />}
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-10 text-sm font-medium leading-snug text-white">{v.title}</span>
      </div>
      <p className="meta mt-2">{compact(v.views)} vues</p>
    </a>
  );
}

/** Interrupteur « Dernières / Les plus vues » : la pastille glisse sous l'option active. */
function SortSwitch({ sort, onChange }: { sort: Sort; onChange: (s: Sort) => void }) {
  const refs = useRef<Record<Sort, HTMLButtonElement | null>>({ latest: null, top: null });
  const [pill, setPill] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const el = refs.current[sort];
    if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
  }, [sort]);
  const OPTS: { id: Sort; label: string }[] = [
    { id: "latest", label: "Dernières" },
    { id: "top", label: "Les plus vues" },
  ];
  return (
    <div role="tablist" aria-label="Tri" className="relative mb-6 inline-flex rounded-full bg-surface p-1">
      <span aria-hidden className="absolute inset-y-1 rounded-full bg-craie transition-all duration-500 ease-[var(--ease-spring)]" style={{ left: pill.left, width: pill.width }} />
      {OPTS.map((o) => (
        <button
          key={o.id}
          ref={(el) => {
            refs.current[o.id] = el;
          }}
          role="tab"
          aria-selected={sort === o.id}
          onClick={() => onChange(o.id)}
          className={`relative z-10 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 md:px-5 ${sort === o.id ? "text-noir" : "text-craie/70 hover:text-craie"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
