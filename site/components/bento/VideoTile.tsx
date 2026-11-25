"use client";

import { useState } from "react";

/**
 * Tuile « Nouvelle vidéo ».
 * - Desktop : la miniature remplit la tuile, le titre est posé dessus.
 * - Mobile : un seul bloc, la miniature propre en haut, le texte en dessous (rien ne se superpose).
 * Au clic, la vidéo se lit dans la tuile.
 */
export function VideoTile({
  id,
  title,
  thumbnail,
  ago,
  duration,
  views,
  label = "Nouvelle vidéo",
  bare = false,
  className = "",
}: {
  id: string;
  title: string;
  thumbnail?: string;
  ago: string;
  duration: string;
  views: string;
  /** texte du cartouche */
  label?: string;
  /** sans la ligne « il y a… · vues · durée » (titre seul) */
  bare?: boolean;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const play = () => setPlaying(true);
  const meta = bare ? null : [ago, `${views} vues`, duration].filter(Boolean).join(" · ");

  const PlayPill = ({ onClick }: { onClick?: () => void }) => (
    <span
      onClick={onClick}
      className="flex shrink-0 items-center gap-2 rounded-full bg-craie py-2.5 pl-3 pr-4 text-sm font-medium text-noir transition-transform duration-300 ease-[var(--ease-spring)] group-hover:scale-105"
    >
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
        <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
      </svg>
      Lire
    </span>
  );

  return (
    <div className={`tile ${className}`}>
      {/* Zone image (ou lecteur) */}
      <div className="relative aspect-video md:absolute md:inset-0 md:aspect-auto">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={play} className="group absolute inset-0 block h-full w-full cursor-pointer text-left" aria-label={`Lire la vidéo : ${title}`}>
            {thumbnail && (
              <img src={thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" referrerPolicy="no-referrer" />
            )}
            <span className="cartouche stamp absolute left-4 top-4 max-md:!text-[15px] md:left-5 md:top-5">{label}</span>
            {/* Desktop : texte posé sur la miniature */}
            <span className="absolute inset-x-0 bottom-0 hidden h-[62%] bg-gradient-to-t from-black via-black/75 to-transparent md:block" />
            <span className="absolute inset-x-5 bottom-5 hidden items-end justify-between gap-6 md:flex">
              <span className="min-w-0">
                {meta && <span className="meta mb-2 block !text-white/70">{meta}</span>}
                <span className="line-clamp-2 max-w-xl text-lg font-semibold xl:text-xl leading-tight tracking-[-0.02em] text-white">{title}</span>
              </span>
              <PlayPill />
            </span>
          </button>
        )}
      </div>

      {/* Mobile : texte sous la miniature */}
      <div className="group flex items-end justify-between gap-4 p-4 md:hidden">
        <div className="min-w-0">
          {meta && <p className="meta mb-1.5">{meta}</p>}
          <p className="line-clamp-2 text-lg font-semibold leading-tight tracking-[-0.02em]">{title}</p>
        </div>
        {!playing && (
          <button type="button" onClick={play} aria-label={`Lire la vidéo : ${title}`}>
            <PlayPill />
          </button>
        )}
      </div>
    </div>
  );
}
