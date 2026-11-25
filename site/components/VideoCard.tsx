import type { Video } from "@/lib/data";
import { compact, duration } from "@/lib/format";

/** Carte vidéo : pas de fond, la miniature fait le travail. Au survol : zoom lent + cartouche « Regarder ». */
export function VideoCard({ v }: { v: Video }) {
  return (
    <a href={v.url} target="_blank" rel="noreferrer" className="group block">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-surface">
        {v.thumbnail && (
          <img src={v.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-105" />
        )}
        <span className="cartouche absolute bottom-3 left-3 !text-[13px] opacity-0 transition-all duration-200 ease-[var(--ease-spring)] [transform:rotate(-2deg)_scale(1.4)] group-hover:opacity-100 group-hover:[transform:rotate(-2deg)_scale(1)]">
          ▶ Regarder
        </span>
        {v.durationSec > 0 && <span className="meta absolute right-2 top-2 rounded bg-black/70 px-1.5 py-0.5 !text-white">{duration(v.durationSec)}</span>}
      </div>
      <p className="mt-3 line-clamp-2 text-[15px] font-medium leading-snug">{v.title}</p>
      <p className="meta mt-1.5">{compact(v.views)} vues</p>
    </a>
  );
}
