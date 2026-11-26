"use client";

import { useEffect, useRef } from "react";

// Même matrice de Bayer 4×4 que le reste du site (tuile Paladium, graphiques)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const RED: [number, number, number] = [246, 2, 4];

const PX = 3; // taille d'un « pixel » de trame
const FPS = 15; // le mouvement est lent : pas besoin de plus

/** Un halo : position (en fraction de l'écran), rayon (fraction du plus grand côté), densité max, opacité. */
type Halo = { x: number; y: number; r: number; dens: number; alpha: number };

/**
 * Fond global : un halo rouge tramé, discret, dans le coin haut droit, qui dérive lentement
 * (et suit un peu la souris).
 * Rendu dans un canvas fixe derrière tout le site ; les tuiles étant opaques, il n'apparaît
 * qu'entre elles et dans les vides. Animations réduites : fond fixe. Onglet masqué : pause.
 */
export function BackgroundFx() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let H = 0;
    let img: ImageData;
    const resize = () => {
      W = Math.ceil(innerWidth / PX);
      H = Math.ceil(innerHeight / PX);
      cv.width = W;
      cv.height = H;
      img = ctx.createImageData(W, H);
    };
    resize();

    // souris (lissée) : décale très légèrement les halos
    const mouse = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5 };
    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX / innerWidth;
      mouse.y = e.clientY / innerHeight;
    };

    const halos = (t: number): Halo[] => {
      mouse.sx += (mouse.x - mouse.sx) * 0.04;
      mouse.sy += (mouse.y - mouse.sy) * 0.04;
      const mx = (mouse.sx - 0.5) * 0.05;
      const my = (mouse.sy - 0.5) * 0.05;
      // un seul halo, discret, dans le coin haut droit
      return [{ x: 0.98 + 0.04 * Math.sin(t / 9.5) + mx, y: 0.02 + 0.05 * Math.sin(t / 13 + 1) + my, r: 0.48 + 0.03 * Math.sin(t / 7), dens: 0.36, alpha: 26 }];
    };

    const draw = (t: number) => {
      const p = img.data;
      p.fill(0);
      const M = Math.max(W, H);
      for (const h of halos(t)) {
        const cx = h.x * W;
        const cy = h.y * H;
        const R = h.r * M;
        // on ne parcourt que le carré qui contient le halo
        const x0 = Math.max(0, Math.floor(cx - R));
        const x1 = Math.min(W, Math.ceil(cx + R));
        const y0 = Math.max(0, Math.floor(cy - R));
        const y1 = Math.min(H, Math.ceil(cy + R));
        for (let y = y0; y < y1; y++)
          for (let x = x0; x < x1; x++) {
            const d = Math.hypot(x - cx, y - cy) / R;
            if (d >= 1) continue;
            const dens = h.dens * Math.pow(1 - d, 1.8); // dégradé doux
            if (dens <= BAYER[(y % 4) * 4 + (x % 4)]) continue;
            const i = (y * W + x) * 4;
            if (p[i + 3] >= h.alpha) continue; // le halo le plus fort l'emporte
            p[i] = RED[0];
            p[i + 1] = RED[1];
            p[i + 2] = RED[2];
            p[i + 3] = h.alpha;
          }
      }
      ctx.putImageData(img, 0, 0);
    };

    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / FPS) return;
      last = now;
      draw(now / 1000);
    };

    const onResize = () => {
      resize();
      draw(performance.now() / 1000);
    };
    addEventListener("resize", onResize);

    if (still) draw(0);
    else {
      addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(loop); // requestAnimationFrame se met en pause si l'onglet est masqué
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", onResize);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full [image-rendering:pixelated]" />;
}
