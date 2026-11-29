"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Biomes : par tuile de l'accueil (href ou titre), sinon par page. */
const TILE_BIOMES: [string, string][] = [
  ["https://paladium-pvp.fr/", "paladium_nether"],
  ["/videos", "riviere_youtube"],
  ["/stats", "badlands_des_stats"],
  ["/projets", "village_des_projets"],
  ["Fuze III", "plaines_de_fuze"],
  ["Didier", "grotte_de_didier"],
  ["On fait un truc", "desert_rouge"],
  ["Lire", "taiga_nouvelle_video"],
];
const PAGE_BIOMES: Record<string, string> = { "/": "bento_plains", "/videos": "riviere_youtube", "/projets": "village_des_projets", "/stats": "badlands_des_stats" };

const sid = () => {
  let id = sessionStorage.getItem("fz-sid");
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem("fz-sid", id);
  }
  return id;
};

const mmss = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
};

function browser() {
  const ua = navigator.userAgent;
  const m = ua.match(/(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/);
  if (!m) return "inconnu";
  const name = { Edg: "Edge", OPR: "Opera", Firefox: "Firefox", Chrome: "Chrome", Version: "Safari" }[m[1]] ?? m[1];
  return `${name} ${m[2]}`;
}

/**
 * Easter egg : F3 (ou Fn+F3) affiche un écran de debug façon Minecraft, en deux colonnes.
 * Gauche : le « jeu » (fps, position, biome, joueurs en ligne en direct, temps de jeu, stats de session).
 * Droite : la machine (navigateur, écran, langue, heure locale…).
 * La présence (joueurs en ligne) bat en continu, même F3 fermé, pour que les compteurs soient justes.
 */
export function DebugOverlay({ days }: { days: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0, z: 0 });
  const [biome, setBiome] = useState("bento_plains");
  const [fps, setFps] = useState(60);
  const [online, setOnline] = useState<{ site: number; page: number } | null>(null);
  const [, force] = useState(0);
  const frames = useRef(0);
  const session = useRef({ start: 0, clicks: 0, keys: 0, scroll: 0, thrown: 0, petted: 0 });

  /* ── Touche F3 + compteurs de session ─────────────────────────────── */
  useEffect(() => {
    session.current.start = Date.now();
    const onKey = (e: KeyboardEvent) => {
      session.current.keys++;
      if (e.key === "F3") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = () => session.current.clicks++;
    let lastY = scrollY;
    const onScroll = () => {
      session.current.scroll += Math.abs(scrollY - lastY);
      lastY = scrollY;
    };
    const onDidier = (e: Event) => {
      const d = (e as CustomEvent<string>).detail;
      if (d === "thrown") session.current.thrown++;
      if (d === "petted") session.current.petted++;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("didier", onDidier);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("didier", onDidier);
    };
  }, []);

  /* ── Présence en direct ───────────────────────────────────────────── */
  useEffect(() => {
    const id = sid();
    let stop = false;
    const beat = () =>
      fetch("/api/presence", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, path }), keepalive: true })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => !stop && d && setOnline(d))
        .catch(() => {});
    beat();
    const t = setInterval(() => document.visibilityState === "visible" && beat(), 20_000);
    const leave = () => navigator.sendBeacon("/api/presence", JSON.stringify({ id, leave: true }));
    window.addEventListener("pagehide", leave);
    return () => {
      stop = true;
      clearInterval(t);
      window.removeEventListener("pagehide", leave);
    };
  }, [path]);

  /* ── Pendant que F3 est ouvert : position, biome, fps, rafraîchissement ── */
  useEffect(() => {
    if (!open) return;
    const onMove = (e: PointerEvent) => {
      setPos({ x: Math.round(e.clientX), y: Math.round(scrollY), z: Math.round(e.clientY) });
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const tile = el?.closest(".tile");
      const key = tile ? `${tile.getAttribute("href") ?? ""} ${tile.textContent ?? ""}` : "";
      const hit = tile && TILE_BIOMES.find(([k]) => (k.startsWith("/") ? tile.getAttribute("href") === k : key.includes(k)));
      setBiome(hit ? hit[1] : PAGE_BIOMES[path] ?? "vide");
    };
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      frames.current++;
      if (t - last > 1000) {
        setFps(frames.current);
        frames.current = 0;
        last = t;
        force((n) => n + 1); // temps de jeu, heure…
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [open, path]);

  if (!open) return null;
  const s = session.current;
  const now = new Date();
  const hh = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const isDay = now.getHours() >= 7 && now.getHours() < 20;
  const fmt = (n: number) => n.toLocaleString("fr-FR");

  const left = [
    "Fuze III 1.21.4 (fuzeiii.fr/vanilla)",
    `${fps} fps T: inf vsync`,
    "",
    `XYZ: ${pos.x} / ${pos.y} / ${pos.z}`,
    `Biome: minecraft:${biome}`,
    `Jour ${fmt(days)} · ${hh} (${isDay ? "jour" : "nuit"})`,
    "",
    online ? `Joueurs sur cette page: ${fmt(online.page)}` : "Joueurs sur cette page: …",
    online ? `Joueurs sur le serveur: ${fmt(online.site)}` : "Joueurs sur le serveur: …",
    "",
    `Temps de jeu: ${mmss(Date.now() - s.start)}`,
    `Clics: ${fmt(s.clicks)} · Touches: ${fmt(s.keys)}`,
    `Blocs parcourus: ${fmt(Math.round(s.scroll / 16))}`,
    `Didier lancé: ${s.thrown} · caressé: ${s.petted}`,
  ];
  const right = [
    `Navigateur: ${browser()}`,
    `Écran: ${screen.width}×${screen.height} @${devicePixelRatio}x`,
    `Fenêtre: ${innerWidth}×${innerHeight}`,
    `Langue: ${navigator.language}`,
    `Cœurs CPU: ${navigator.hardwareConcurrency ?? "?"}`,
    "",
    `Mode: ${matchMedia("(prefers-color-scheme: dark)").matches ? "sombre" : "clair"} · ${matchMedia("(prefers-reduced-motion: reduce)").matches ? "animations réduites" : "animations ok"}`,
    "",
    "Appuie sur F3 pour fermer",
  ];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-3 top-20 z-[70] flex justify-between gap-6 font-pixel text-[13px] leading-[1.35] text-white md:text-[15px]">
      <Col rows={left} align="" />
      <Col rows={right} align="text-right max-md:hidden" />
    </div>
  );
}

function Col({ rows, align }: { rows: string[]; align: string }) {
  return (
    <div className={align}>
      {rows.map((r, i) => (r ? <p key={i}><span className="bg-black/60 px-1">{r}</span></p> : <p key={i}>&nbsp;</p>))}
    </div>
  );
}
