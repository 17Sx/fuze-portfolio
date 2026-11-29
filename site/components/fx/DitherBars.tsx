"use client";

import { useEffect, useRef } from "react";
import { compact } from "@/lib/format";

// Même matrice de Bayer 4×4 que DitherImage (Paladium)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const RED = [246, 2, 4];
const CHALK = [242, 240, 235];

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

type Year = { year: number; views: number };

/**
 * Histogramme « vues par année » en tramage ordonné.
 * Lisibilité d'abord : chaque barre a un chapeau plein (sa silhouette se lit d'un coup d'œil),
 * la trame ne sert qu'au remplissage ; ligne de base + années aux extrémités.
 * L'année record en rouge. Survol d'une barre : elle s'allume et affiche « année · vues ».
 */
export function DitherBars({
  data,
  pixel = 2,
  axis = "ends",
  accent = "max",
  format = compact,
  label = "Vues par année",
  className = "",
}: {
  data: Year[];
  pixel?: number;
  axis?: "ends" | "all" | "none";
  /** barre en rouge : la plus haute (« max ») ou la dernière (« last », utile pour un cumul) */
  accent?: "max" | "last";
  /** mise en forme de la valeur dans l'info-bulle (vues par défaut) */
  format?: (n: number) => string;
  /** début du libellé accessible du graphique */
  label?: string;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    const tp = tip.current;
    if (!el || !cv || !tp) return;
    const values = data.map((d) => d.views);
    const max = Math.max(1, ...values); // au moins 1 : une série toute à zéro ne divise pas par 0
    const n = values.length;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let grow = reduce ? 1 : 0; // montée des barres à l'apparition
    let active = -1; // barre survolée
    let raf = 0;
    const t0 = performance.now() + 250;

    const geom = () => {
      const W = Math.max(1, Math.round(el.clientWidth / pixel));
      const H = Math.max(1, Math.round(cv.clientHeight / pixel));
      const gap = 2;
      const slot = (W + gap) / n;
      return { W, H, gap, slot };
    };

    const draw = () => {
      const { W, H, gap, slot } = geom();
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      const ctx = cv.getContext("2d")!;
      const img = ctx.createImageData(W, H);
      const p = img.data;
      const put = (x: number, y: number, c: number[], a = 255) => {
        const i = (y * W + x) * 4;
        p[i] = c[0];
        p[i + 1] = c[1];
        p[i + 2] = c[2];
        p[i + 3] = a;
      };

      const base = H - 1; // ligne de base
      const cap = 2; // chapeau plein en haut de chaque barre

      for (let b = 0; b < n; b++) {
        const x0 = Math.round(b * slot);
        const x1 = Math.max(x0 + 1, Math.round((b + 1) * slot) - gap);
        const record = accent === "last" ? b === n - 1 : values[b] === max;
        const hot = b === active;
        const local = Math.min(1, Math.max(0, grow * 1.6 - (b / n) * 0.6));
        const h = Math.max(1, Math.round((values[b] / max) * (base - 1) * easeOut(local)));
        const color = record ? RED : CHALK;
        const dim = record || hot ? 255 : active >= 0 ? 110 : 170;
        // trame : dense sous le chapeau, qui s'éclaircit vers le bas
        const top = record || hot ? 0.85 : 0.55;
        const bottom = record || hot ? 0.3 : 0.12;
        for (let y = base - h; y < base; y++) {
          const k = (y - (base - h)) / Math.max(1, h - 1);
          const d = y < base - h + cap ? 1 : top + (bottom - top) * k;
          for (let x = x0; x < x1 && x < W; x++) if (d > BAYER[(y % 4) * 4 + (x % 4)]) put(x, y, color, dim);
        }
      }
      // ligne de base pointillée (1 pixel sur 2)
      for (let x = 0; x < W; x += 2) put(x, base, CHALK, 90);
      ctx.putImageData(img, 0, 0);

      // info-bulle de la barre survolée
      if (active >= 0) {
        const cx = ((Math.round(active * slot) + Math.round((active + 1) * slot) - gap) / 2) * pixel;
        tp.textContent = `${data[active].year} · ${format(data[active].views)}`;
        tp.style.left = `${Math.min(Math.max(cx, tp.offsetWidth / 2), el.clientWidth - tp.offsetWidth / 2)}px`;
        tp.dataset.on = "true";
      } else tp.dataset.on = "false";
    };

    const tick = (now: number) => {
      grow = reduce ? 1 : Math.min(1, Math.max(0, (now - t0) / 1100));
      draw();
      raf = grow < 1 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const { slot } = geom();
      const b = Math.floor((e.clientX - r.left) / pixel / slot);
      const next = b >= 0 && b < n ? b : -1;
      if (next !== active) {
        active = next;
        if (!raf) draw();
      }
    };
    const onLeave = () => {
      active = -1;
      if (!raf) draw();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    const ro = new ResizeObserver(() => (raf ? undefined : draw()));
    ro.observe(el);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [data, pixel, accent, format]);

  const first = data[0]?.year;
  const last = data.at(-1)?.year;

  return (
    <div ref={wrap} className={`relative flex flex-col ${className}`}>
      <span
        ref={tip}
        aria-hidden
        data-on="false"
        className="meta pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-craie px-1.5 py-0.5 !text-noir transition-opacity duration-150 data-[on=false]:opacity-0"
      />
      <canvas ref={canvas} role="img" aria-label={`${label}, de ${first} à ${last}`} className="min-h-0 w-full flex-1 [image-rendering:pixelated]" />
      {axis === "none" ? null : axis === "all" ? (
        // une étiquette par barre (année sur deux chiffres)
        <div aria-hidden className="meta mt-2 flex" style={{ gap: 2 * pixel }}>
          {data.map((d) => (
            <span key={d.year} className="min-w-0 flex-1 text-center max-md:!text-[9px] max-md:!tracking-normal">
              {String(d.year).slice(2)}
            </span>
          ))}
        </div>
      ) : (
        <div aria-hidden className="meta mt-1.5 flex justify-between">
          <span>{first}</span>
          <span>{last}</span>
        </div>
      )}
    </div>
  );
}
