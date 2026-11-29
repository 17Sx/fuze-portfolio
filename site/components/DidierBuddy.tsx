"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pixel } from "@/components/fx/Pixel";

const LINES = [
  "Salut, moi c'est Didier.",
  "Je suis un Blockling, pas un cube.",
  "T'es abonné au moins ?",
  "J'ai mon propre tome de BD, moi.",
  "Arrête de cliquer…",
  "Encore un clic et je m'habille.",
];

/** Répliques de Napolidier (7e clic) : impérial, un peu pompeux. */
const NAPO = [
  "Napolidier, empereur des Blocklings.",
  "Impossible n'est pas Blockling.",
  "Du haut de ces pixels, quarante siècles vous contemplent.",
  "Petit ? Non. Compact.",
  "Austerlitz, c'était moi. Enfin, presque.",
  "Mon bicorne est plus grand que moi. Et alors ?",
];

/** Réactions, version normale / version Napolidier */
const SAY = {
  grab: ["Hé ! Pose-moi !", "Lâchez l'Empereur !"],
  land: ["Ouille. Ça va, ça va.", "Waterloo… encore."],
  hurt: ["Aïe !", "Lèse-majesté !"],
  pet: [["Hmm… encore.", "Ronron (oui, je ronronne)."], ["Sa Majesté apprécie.", "Continuez, soldat."]],
  wake: ["Hein ? Je dormais pas.", "L'Empereur ne dort jamais."],
} as const;

const G = 0.0028; // gravité (px/ms²)
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

type Heart = { id: number; x: number; d: number; s: number };

/**
 * Didier, le compagnon interactif.
 * - se penche vers le curseur, parle au clic, s'endort, devient Napolidier au 7e clic ;
 * - coup de souris rapide : « Aïe ! » ;
 * - on peut l'attraper et le lancer : il rebondit dans sa tuile puis revient à sa place ;
 * - on le caresse (curseur lent, en va-et-vient sur lui) : des cœurs pixel s'envolent.
 */
export function DidierBuddy({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const [lean, setLean] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [hurt, setHurt] = useState(0);
  const [asleep, setAsleep] = useState(false);
  const [hop, setHop] = useState(false);
  const [purr, setPurr] = useState(false);
  const [hearts, setHearts] = useState<Heart[]>([]);
  const [napo, setNapo] = useState(false);
  const napoRef = useRef(false);
  napoRef.current = napo;
  const v = () => (napoRef.current ? 1 : 0); // index de la réplique selon la forme
  const clicks = useRef(0);
  const t = useRef<{ bubble?: ReturnType<typeof setTimeout>; idle?: ReturnType<typeof setTimeout>; lock?: boolean }>({});

  // État physique (hors React : mis à jour à chaque image)
  const phy = useRef({
    x: 0, y: 0, vx: 0, vy: 0, rot: 0, sq: 0,
    down: false, drag: false, sx: 0, sy: 0, ox: 0, oy: 0,
    lx: 0, ly: 0, lt: 0,
    b: { minX: 0, maxX: 0, minY: 0 },
    raf: 0, suppress: false,
  });

  const say = useCallback((s: string, ms = 2400) => {
    setBubble(s);
    clearTimeout(t.current.bubble);
    t.current.bubble = setTimeout(() => setBubble(null), ms);
  }, []);

  const wake = useCallback(() => {
    setAsleep(false);
    clearTimeout(t.current.idle);
    t.current.idle = setTimeout(() => setAsleep(true), 12000);
  }, []);

  const paint = useCallback(() => {
    const p = phy.current;
    const el = body.current;
    if (!el) return;
    el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg) scale(${1 + p.sq}, ${1 - p.sq})`;
  }, []);

  const loveburst = useCallback(() => {
    const now = Date.now();
    const add = Array.from({ length: 5 }, (_, i) => ({ id: now + i, x: 20 + Math.random() * 60, d: i * 90, s: 10 + Math.random() * 8 }));
    setHearts((h) => [...h, ...add]);
    setTimeout(() => setHearts((h) => h.filter((x) => !add.includes(x))), 1800);
    setPurr(true);
    setTimeout(() => setPurr(false), 900);
  }, []);

  /* ── Suivi global du curseur : se pencher, « Aïe », caresses ─────────── */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // vitesse lissée sur ~80 ms (les souris à haute fréquence envoient des événements très rapprochés)
    let trail: { x: number; y: number; t: number }[] = [];
    let last = { x: 0, y: 0 };
    let pet = { dist: 0, at: 0, cool: 0 };
    const onMove = (e: PointerEvent) => {
      wake();
      const el = ref.current;
      if (!el || phy.current.down) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      setLean(clamp(dx / 60, -8, 8));
      const now = performance.now();
      const d = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      last = { x: e.clientX, y: e.clientY };
      trail.push({ x: e.clientX, y: e.clientY, t: now });
      trail = trail.filter((s) => now - s.t < 80);
      let path = 0;
      for (let k = 1; k < trail.length; k++) path += Math.hypot(trail[k].x - trail[k - 1].x, trail[k].y - trail[k - 1].y);
      const speed = trail.length > 1 ? path / Math.max(16, now - trail[0].t) : 0;
      const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top + r.height * 0.15 && e.clientY < r.bottom;
      if (!inside) return;
      if (speed > 2.4 && !t.current.lock) {
        t.current.lock = true;
        setHurt(dx > 0 ? -1 : 1);
        say(SAY.hurt[v()]);
        setTimeout(() => setHurt(0), 320);
        setTimeout(() => (t.current.lock = false), 1200);
        pet.dist = 0;
      } else if (speed > 0.03 && speed < 0.9) {
        // caresse : on accumule la distance parcourue lentement sur lui
        if (now - pet.at > 700) pet.dist = 0;
        pet.at = now;
        pet.dist += d;
        if (pet.dist > 420 && now > pet.cool) {
          pet = { dist: 0, at: now, cool: now + 900 };
          loveburst();
          window.dispatchEvent(new CustomEvent("didier", { detail: "petted" }));
          const lines = SAY.pet[v()];
          say(lines[Math.floor(Math.random() * lines.length)], 1800);
        }
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    wake();
    return () => window.removeEventListener("pointermove", onMove);
  }, [say, wake, loveburst]);

  /* ── Lancer : physique simple dans les limites de la tuile ─────────────── */
  const simulate = useCallback(() => {
    const p = phy.current;
    let prev = performance.now();
    let home = 0; // phase de retour à pied
    let hardLanding = false;
    let homeX = 0;
    const step = (now: number) => {
      const dt = Math.min(32, now - prev);
      prev = now;
      if (home === 0) {
        p.vy += G * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < p.b.minX) { p.x = p.b.minX; p.vx = Math.abs(p.vx) * 0.6; }
        if (p.x > p.b.maxX) { p.x = p.b.maxX; p.vx = -Math.abs(p.vx) * 0.6; }
        if (p.y < p.b.minY) { p.y = p.b.minY; p.vy = Math.abs(p.vy) * 0.5; }
        const grounded = p.y >= 0;
        if (grounded) {
          p.y = 0;
          if (p.vy > 0.35) {
            p.sq = clamp(p.vy * 0.12, 0.06, 0.2);
            if (p.vy > 1.1) hardLanding = true;
            p.vy = -p.vy * 0.42;
          } else p.vy = 0;
          p.vx *= 0.86;
          p.rot *= 0.8;
        } else p.rot += p.vx * dt * 0.25;
        if (grounded && p.vy === 0 && Math.abs(p.vx) < 0.02) {
          p.rot = 0;
          if (hardLanding) say(SAY.land[v()]);
          homeX = p.x;
          home = Math.abs(p.x) > 4 ? now : -1;
        }
      } else if (home > 0) {
        // retour à sa place en petits sauts
        const k = Math.min(1, (now - home) / Math.max(400, Math.abs(homeX) * 4));
        p.x = homeX * (1 - k);
        p.y = -Math.abs(Math.sin(k * Math.PI * 3)) * 10;
        if (k >= 1) {
          p.x = 0;
          p.y = 0;
          home = -1;
        }
      }
      p.sq *= 0.8;
      paint();
      if (home === -1 && Math.abs(p.sq) < 0.002) {
        p.sq = 0;
        paint();
        p.raf = 0;
        return;
      }
      p.raf = requestAnimationFrame(step);
    };
    cancelAnimationFrame(p.raf);
    p.raf = requestAnimationFrame(step);
  }, [paint, say]);

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = phy.current;
    const tile = ref.current?.closest(".tile");
    const el = body.current;
    if (!tile || !el) return;
    cancelAnimationFrame(p.raf);
    p.raf = 0;
    const tr = tile.getBoundingClientRect();
    const br = el.getBoundingClientRect();
    // limites, exprimées par rapport à la position de repos
    const restL = br.left - p.x;
    const restR = br.right - p.x;
    const restT = br.top - p.y;
    p.b = { minX: tr.left + 6 - restL, maxX: tr.right - 6 - restR, minY: tr.top + 6 - restT };
    p.down = true;
    p.drag = false;
    p.sx = e.clientX;
    p.sy = e.clientY;
    p.ox = p.x;
    p.oy = p.y;
    p.lx = e.clientX;
    p.ly = e.clientY;
    p.lt = performance.now();
    p.vx = p.vy = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = phy.current;
    if (!p.down) return;
    if (!p.drag && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 6) {
      p.drag = true;
      wake();
      say(SAY.grab[v()], 1600);
    }
    if (!p.drag) return;
    const now = performance.now();
    const dt = Math.max(1, now - p.lt);
    // vitesse lissée pour le lâcher
    p.vx = p.vx * 0.4 + ((e.clientX - p.lx) / dt) * 0.6;
    p.vy = p.vy * 0.4 + ((e.clientY - p.ly) / dt) * 0.6;
    p.lx = e.clientX;
    p.ly = e.clientY;
    p.lt = now;
    p.x = clamp(p.ox + e.clientX - p.sx, p.b.minX, p.b.maxX);
    p.y = clamp(p.oy + e.clientY - p.sy, p.b.minY, 0);
    p.rot = clamp(p.vx * 18, -25, 25);
    paint();
  };

  const onPointerUp = () => {
    const p = phy.current;
    if (!p.down) return;
    p.down = false;
    if (!p.drag) return;
    p.suppress = true; // ce n'était pas un clic
    p.vx = clamp(p.vx, -3, 3);
    p.vy = clamp(p.vy, -3, 3);
    window.dispatchEvent(new CustomEvent("didier", { detail: "thrown" }));
    simulate();
  };

  const onClick = () => {
    if (phy.current.suppress) {
      phy.current.suppress = false;
      return;
    }
    wake();
    clicks.current += 1;
    const n = clicks.current;
    if (asleep) say(SAY.wake[v()]);
    else if (!napo && n === 7) {
      setNapo(true);
      window.dispatchEvent(new CustomEvent("didier", { detail: "napo-on" }));
      clicks.current = 0;
      say("Napolidier, pour vous servir.");
    } else if (napo && n > NAPO.length) {
      // après tout son discours, il abdique
      setNapo(false);
      window.dispatchEvent(new CustomEvent("didier", { detail: "napo-off" }));
      clicks.current = 0;
      say("Bon. J'abdique.");
    } else say(napo ? NAPO[n - 1] : LINES[(n - 1) % LINES.length]);
    setHop(false);
    requestAnimationFrame(() => setHop(true));
    setTimeout(() => setHop(false), 480);
  };

  useEffect(() => {
    const timers = t.current;
    const p = phy.current;
    return () => {
      cancelAnimationFrame(p.raf);
      clearTimeout(timers.bubble);
      clearTimeout(timers.idle);
    };
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <span className="bubble bottom-full left-1/2 mb-3 w-max max-w-full -translate-x-1/2 text-balance text-center !whitespace-normal" data-on={bubble ? "true" : "false"} aria-live="polite">
        {bubble}
      </span>
      {asleep && (
        <span aria-hidden className="meta absolute -top-2 right-2 animate-pulse !text-craie">
          z z z
        </span>
      )}
      {/* Cœurs pixel des caresses */}
      {hearts.map((h) => (
        <span key={h.id} aria-hidden className="pointer-events-none absolute bottom-[55%] z-10 text-rouge" style={{ left: `${h.x}%`, width: h.s * 1.6, animation: `didier-heart 1.4s ${h.d}ms var(--ease-expo) both` }}>
          <Pixel shape="heart" className="block h-auto w-full" />
        </span>
      ))}
      <button
        type="button"
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="Didier, la mascotte. Clique-le, attrape-le, caresse-le."
        className="block w-full cursor-grab touch-none select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-craie active:cursor-grabbing"
      >
        <span ref={body} className="block origin-[50%_90%] will-change-transform">
          <img
            src={napo ? "/img/stickers/napolidier.webp" : "/img/stickers/didier.webp"}
            alt=""
            draggable={false}
            className={`pointer-events-none w-full drop-shadow-[0_24px_36px_rgba(0,0,0,0.6)] ${hop ? "animate-[didier-hop_460ms_var(--ease-spring)]" : purr ? "animate-[didier-purr_900ms_ease-in-out]" : ""}`}
            style={{
              transform: `translateX(${hurt * 18}px) rotate(${lean + hurt * -10 - 4}deg) ${asleep ? "scale(1.01, 0.98)" : ""}`,
              transformOrigin: "50% 90%",
              transition: "transform 260ms var(--ease-spring), filter 120ms",
              filter: hurt ? "sepia(1) saturate(9) hue-rotate(-50deg) brightness(.9)" : undefined,
            }}
          />
        </span>
      </button>
      <style>{`
        @keyframes didier-hop{30%{translate:0 6px;scale:1.1 .9}60%{translate:0 -34px;scale:.95 1.05}}
        @keyframes didier-purr{20%,60%{scale:1.04 .96}40%,80%{scale:.98 1.02}}
        @keyframes didier-heart{0%{opacity:0;transform:translateY(10px) scale(.4)}20%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-90px) translateX(var(--dx,0)) scale(.8)}}
      `}</style>
    </div>
  );
}
