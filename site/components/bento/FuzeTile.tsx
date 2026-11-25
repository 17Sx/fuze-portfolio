"use client";

import { useEffect, useRef, useState } from "react";
import { Pixel, type PixelShape } from "@/components/fx/Pixel";

const POSES = [
  { src: "/img/stickers/fuze-pointe-v2.webp", alt: "Fuze qui pointe vers le texte", say: "Version dessinée !" },
  { src: "/img/stickers/chibi-manette-v2.webp", alt: "Fuze en version dessinée, manette à la main", say: "Retour en vrai." },
];

/** Le mot qui tourne dans l'accroche */
const WORDS = ["débiles", "énormes", "carrées"];

/** Petits objets pixel qui flottent dans le vide en haut de la tuile (desktop) */
const ITEMS: { shape: PixelShape; cls: string; depth: number; delay: number }[] = [
  { shape: "heart", cls: "left-[58%] top-[14%] w-5 text-rouge", depth: 14, delay: 0 },
  { shape: "gem", cls: "left-[78%] top-[24%] w-6 text-craie/80", depth: 22, delay: 600 },
  { shape: "spark", cls: "left-[47%] top-[36%] w-3.5 text-craie/50", depth: 9, delay: 1200 },
  { shape: "spark", cls: "left-[88%] top-[9%] w-2.5 text-craie/35", depth: 6, delay: 300 },
];

/**
 * Tuile d'identité. Fuze (coupé en bas et à gauche) et le chibi (coupé en bas) restent posés
 * sur le bord bas, côté gauche. Clic : on passe du vrai Fuze au chibi (et inversement).
 * Petits plus : le mot de l'accroche change tout seul, et des objets pixel flottent,
 * suivent un peu le curseur (parallaxe) et sautent quand on clique sur Fuze.
 */
export function FuzeTile({ className = "" }: { className?: string }) {
  const [i, setI] = useState(0);
  const [swap, setSwap] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [word, setWord] = useState(0);
  const [burst, setBurst] = useState(0);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tile = useRef<HTMLElement>(null);

  // largeur réelle de chaque mot (mesurée une fois la police chargée, et au redimensionnement)
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const [widths, setWidths] = useState<number[]>([]);
  useEffect(() => {
    const measure = () => setWidths(words.current.map((el) => el?.offsetWidth ?? 0));
    document.fonts.ready.then(measure);
    addEventListener("resize", measure);
    return () => removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2600);
    return () => clearInterval(id);
  }, []);

  const toggle = () => {
    setSwap(true);
    setTimeout(() => {
      setI((v) => (v + 1) % POSES.length);
      setSwap(false);
    }, 180);
    setBubble(POSES[i].say);
    setBurst((b) => b + 1);
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setBubble(null), 1800);
  };

  // parallaxe : position du curseur dans la tuile, de -1 à 1
  const onMove = (e: React.PointerEvent) => {
    const el = tile.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    el.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };

  const pose = POSES[i];

  return (
    <section ref={tile} onPointerMove={onMove} data-has-sticker className={`tile group ${className}`}>
      {/* Objets pixel (desktop) */}
      {ITEMS.map((it, k) => (
        <span
          key={`${k}-${burst}`}
          aria-hidden
          className={`pointer-events-none absolute max-md:hidden ${it.cls}`}
          style={{ transform: `translate(calc(var(--px, 0) * ${it.depth}px), calc(var(--py, 0) * ${it.depth}px))`, transition: "transform .6s var(--ease-expo)" }}
        >
          <span className="block" style={{ animation: `${burst ? "fz-pop .6s var(--ease-spring) both, " : ""}fz-bob 3.2s ${it.delay}ms ease-in-out infinite` }}>
            <Pixel shape={it.shape} className="block h-auto w-full" />
          </span>
        </span>
      ))}

      {/* Sticker ancré coin bas-gauche, largeur bornée */}
      <button
        type="button"
        onClick={toggle}
        aria-label="Changer de version : en vrai ou en dessin"
        className="absolute bottom-0 left-0 h-[56%] w-[62%] cursor-pointer outline-none md:h-[90%] md:w-[44%]"
      >
        {/* Boîte bornée en largeur ET en hauteur : le sticker reste collé en bas à gauche sans jamais être coupé en haut */}
        <img
          src={pose.src}
          alt={pose.alt}
          draggable={false}
          className="block h-full w-full origin-bottom-left object-contain object-left-bottom transition-transform duration-200 ease-[var(--ease-spring)] group-hover:scale-[1.02]"
          style={{ transform: swap ? "scale(.92, .86)" : undefined }}
        />
        <span className="bubble bottom-[78%] left-[62%]" data-on={bubble ? "true" : "false"} aria-live="polite">
          {bubble}
        </span>
      </button>

      {/* Texte : à droite sur desktop, en haut sur mobile — jamais sous le sticker */}
      <div className="relative ml-auto flex h-full w-[54%] flex-col justify-end p-6 max-md:w-full max-md:justify-start lg:p-6">
        <div className="max-md:w-full">
          <h1 className="text-[clamp(2.2rem,3.3vw,3.2rem)] font-bold leading-[0.95] tracking-[-0.05em]">Fuze III</h1>
          <p className="mt-3 max-w-[16rem] text-[17px] leading-snug text-craie/80">
            J&apos;ai des idées{" "}
            {/* Mots empilés dans la même case ; la case prend la largeur du mot affiché (transition),
                chaque soulignement fait exactement la largeur de son mot */}
            <span
              className="relative inline-grid overflow-hidden align-bottom transition-[width] duration-500 ease-[var(--ease-expo)]"
              style={widths[word] ? { width: widths[word] } : undefined}
            >
              {WORDS.map((w, k) => (
                <span
                  key={w}
                  ref={(el) => {
                    words.current[k] = el;
                  }}
                  aria-hidden={k !== word}
                  className="relative col-start-1 row-start-1 justify-self-start whitespace-nowrap font-medium text-craie transition-[transform,opacity] duration-500 ease-[var(--ease-expo)]"
                  style={{ transform: `translateY(${k === word ? 0 : k === (word + WORDS.length - 1) % WORDS.length ? -100 : 100}%)`, opacity: k === word ? 1 : 0 }}
                >
                  {w}
                  <span className="absolute inset-x-0 bottom-[0.08em] h-[2px] bg-rouge" />
                </span>
              ))}
            </span>
            , et je les documente ici.
          </p>
          <p className="meta mt-4">Depuis 2012</p>
        </div>
      </div>

      <style>{`
        @keyframes fz-bob{50%{translate:0 -6px}}
        @keyframes fz-pop{0%{scale:1}35%{scale:1.8;rotate:-12deg}100%{scale:1;rotate:0deg}}
      `}</style>
    </section>
  );
}
