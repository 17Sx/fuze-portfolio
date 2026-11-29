"use client";

import { useEffect, useRef } from "react";

// Matrice de Bayer 4×4 (seuils ordonnés)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

type Props = {
  src: string;
  /** couleur des zones sombres (mode « duo ») */
  dark?: string;
  /** couleur des zones claires (mode « duo »), ou de l'encre (mode « ink ») */
  light?: string;
  pixel?: number;
  /**
   * duo : deux couleurs, image recadrée en « cover » (tuile Paladium) ;
   * ink : seules les zones sombres sont imprimées (points d'encre), le reste est transparent —
   *       l'image (un sticker détouré) est posée en bas à droite, comme une impression sur papier.
   */
  mode?: "duo" | "ink";
  className?: string;
};

/**
 * Image rendue en tramage ordonné, gros pixels.
 * Au survol du parent `.group`, l'image d'origine revient en fondu.
 */
export function DitherImage({ src, dark = "#0b0b0b", light = "#f60204", pixel = 3, mode = "duo", className = "" }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const img = new Image();
    if (/^https?:/.test(src)) img.crossOrigin = "anonymous"; // miniatures YouTube : CORS ouvert
    img.src = src;
    const [d, l] = [hex(dark), hex(light)];

    const draw = () => {
      if (!img.complete || !img.naturalWidth) return;
      const W = Math.max(1, Math.round(el.clientWidth / pixel));
      const H = Math.max(1, Math.round(el.clientHeight / pixel));
      cv.width = W;
      cv.height = H;
      const ctx = cv.getContext("2d", { willReadFrequently: true })!;
      ctx.clearRect(0, 0, W, H);
      if (mode === "ink") {
        // « contain », calé en bas à droite (le sticker reste posé sur le bord bas)
        const r = Math.min(W / img.naturalWidth, H / img.naturalHeight);
        const w = img.naturalWidth * r;
        const h = img.naturalHeight * r;
        ctx.drawImage(img, W - w, H - h, w, h);
      } else {
        const r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
        const w = img.naturalWidth * r;
        const h = img.naturalHeight * r;
        ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      }
      const data = ctx.getImageData(0, 0, W, H);
      const p = data.data;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          const lum = (0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]) / 255;
          const t = BAYER[(y % 4) * 4 + (x % 4)];
          if (mode === "ink") {
            const on = p[i + 3] > 128 && (1 - lum) * 1.1 > t;
            p[i] = l[0];
            p[i + 1] = l[1];
            p[i + 2] = l[2];
            p[i + 3] = on ? 255 : 0;
          } else {
            const c = lum * 1.15 - 0.05 > t ? l : d;
            p[i] = c[0];
            p[i + 1] = c[1];
            p[i + 2] = c[2];
            p[i + 3] = 255;
          }
        }
      ctx.putImageData(data, 0, 0);
    };

    img.onload = draw;
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => {
      img.onload = null;
      ro.disconnect();
    };
  }, [src, dark, light, pixel, mode]);

  return (
    <div ref={wrap} className={`overflow-hidden ${className || "relative"}`}>
      <canvas ref={canvas} className="absolute inset-0 h-full w-full [image-rendering:pixelated]" />
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${mode === "ink" ? "object-contain object-right-bottom" : "object-cover"}`}
      />
    </div>
  );
}
