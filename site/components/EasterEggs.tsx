"use client";

import { useEffect, useRef } from "react";
import { DIDIER_ASCII } from "@/lib/didier-ascii";

const WORD = "didier";
let greeted = false; // le message console ne s'affiche qu'une fois (même en double rendu dev)

/**
 * Easter eggs globaux :
 * - message pour les curieux qui ouvrent la console ;
 * - taper « didier » n'importe où : une pluie de Didier tombe et s'empile en bas de l'écran.
 */
export function EasterEggs() {
  const layer = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  /* ── Console ─────────────────────────────────────────────────────────── */
  useEffect(() => {
    if (greeted) return;
    greeted = true;
    // Didier à gauche, le texte aligné à sa droite, le tout dans un bloc noir
    // padding vertical : le fond noir couvre l'interligne (sinon des rayures apparaissent)
    const base = "font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.15;padding:2px 0;background:#0b0b0b;";
    const art = base + "color:#f2f0eb;";
    const eye = base + "color:#f60204;";
    const EYES = { rows: [5, 6, 7], from: 10, to: 19 }; // les yeux de Didier, en rouge
    const T: Record<number, [string, string]> = {
      3: ["Salut, curieux.", base + "color:#fff;font-weight:700;"],
      4: ["Moi c'est Didier, un Blockling.", base + "color:#8a877f;"],
      5: ["Pas un cube. Merci.", base + "color:#8a877f;"],
      8: ["› tape « didier » sur le site", base + "color:#f60204;"],
      9: ["› appuie sur F3", base + "color:#f60204;"],
    };
    const pad = Math.max(...Object.values(T).map(([s]) => s.length)) + 2;
    let fmt = "";
    const styles: string[] = [];
    ["", ...DIDIER_ASCII, ""].forEach((line, i) => {
      const [txt, st] = T[i - 1] ?? ["", base];
      const a = line || "⠀".repeat(DIDIER_ASCII[0].length);
      if (EYES.rows.includes(i - 1)) {
        fmt += `%c  ${a.slice(0, EYES.from)}%c${a.slice(EYES.from, EYES.to)}%c${a.slice(EYES.to)}   `;
        styles.push(art, eye, art);
      } else {
        fmt += `%c  ${a}   `;
        styles.push(art);
      }
      fmt += `%c${txt.padEnd(pad)}\n`;
      styles.push(st);
    });
    console.log(fmt, ...styles);
  }, []);

  /* ── Pluie de Didier ─────────────────────────────────────────────────── */
  useEffect(() => {
    let typed = "";
    let raf = 0;
    const rain = () => {
      const host = layer.current;
      if (!host || busy.current) return;
      busy.current = true;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const W = innerWidth;
      const H = innerHeight;
      const size = Math.round(clamp(W / 14, 56, 96));
      const cols = Math.max(1, Math.floor(W / (size * 0.8)));
      const heights = new Array(cols).fill(0); // hauteur de pile par colonne
      const count = reduce ? 0 : Math.min(42, cols * 3);
      type D = { el: HTMLImageElement; x: number; y: number; vy: number; rot: number; vr: number; floor: number; t0: number; done: boolean };
      const ds: D[] = [];
      for (let i = 0; i < count; i++) {
        const c = Math.floor(Math.random() * cols);
        const el = document.createElement("img");
        el.src = Math.random() < 0.08 ? "/img/stickers/napolidier.webp" : "/img/stickers/didier.webp";
        el.alt = "";
        el.draggable = false;
        el.style.cssText = `position:absolute;left:0;top:0;width:${size}px;will-change:transform;filter:drop-shadow(0 10px 16px rgba(0,0,0,.5))`;
        host.appendChild(el);
        const floor = H - size * 0.92 - heights[c];
        heights[c] += size * 0.62;
        ds.push({ el, x: c * size * 0.8 + (Math.random() - 0.5) * size * 0.3, y: -size - Math.random() * H * 0.9, vy: 0, rot: (Math.random() - 0.5) * 60, vr: (Math.random() - 0.5) * 0.3, floor, t0: 0, done: false });
      }
      let prev = performance.now();
      const start = prev;
      const step = (now: number) => {
        const dt = Math.min(32, now - prev);
        prev = now;
        const leaving = now - start > 4200;
        let alive = 0;
        for (const d of ds) {
          if (leaving) {
            // la pile s'effondre : tout retombe hors de l'écran
            d.vy += 0.004 * dt;
            d.y += d.vy * dt;
            d.rot += d.vr * dt;
          } else if (!d.done) {
            d.vy += 0.0032 * dt;
            d.y += d.vy * dt;
            d.rot += d.vr * dt;
            if (d.y >= d.floor) {
              d.y = d.floor;
              if (d.vy > 0.5) d.vy = -d.vy * 0.3;
              else {
                d.vy = 0;
                d.vr = 0;
                d.done = true;
              }
            }
          }
          if (d.y < H + size) alive++;
          d.el.style.transform = `translate(${d.x}px, ${d.y}px) rotate(${d.rot}deg)`;
        }
        if (leaving && !alive) {
          host.replaceChildren();
          busy.current = false;
          return;
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName))) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
      if (typed === WORD) {
        typed = "";
        rain();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" />;
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}
