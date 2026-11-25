"use client";

import { useState, type CSSProperties } from "react";

/**
 * Sticker de la DA.
 * - "free"         : personnage entier, peut flotter, s'incliner, rebondir.
 * - "bottom"       : coupé en bas, toujours posé sur le bord bas de son conteneur.
 * - "bottom-left" / "bottom-right" : coupé sur deux côtés, collé dans le coin.
 * Le parent gère le placement (absolute + bottom:0…). Ici on fixe l'origine des animations
 * pour qu'un sticker ancré ne se décolle jamais de son bord.
 */
export type Anchor = "free" | "bottom" | "bottom-left" | "bottom-right";

const ORIGIN: Record<Anchor, string> = {
  free: "50% 50%",
  bottom: "50% 100%",
  "bottom-left": "0% 100%",
  "bottom-right": "100% 100%",
};

export function Sticker({
  src,
  alt = "",
  anchor = "free",
  tilt = 0,
  className = "",
  style,
  onPop,
  priority = false,
}: {
  src: string;
  alt?: string;
  anchor?: Anchor;
  tilt?: number;
  className?: string;
  style?: CSSProperties;
  onPop?: () => void;
  priority?: boolean;
}) {
  const [pop, setPop] = useState(false);
  const free = anchor === "free";

  return (
    <button
      type="button"
      aria-label={alt || "Sticker"}
      onClick={() => {
        onPop?.();
        setPop(false);
        requestAnimationFrame(() => setPop(true));
        setTimeout(() => setPop(false), 480);
      }}
      className={`stk ${free ? "free" : "anch"} ${pop ? "pop" : ""} block cursor-pointer select-none outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-craie ${className}`}
      style={{ ...style, ["--tilt" as string]: `${free ? tilt : 0}deg`, ["--o" as string]: ORIGIN[anchor] }}
    >
      <img src={src} alt="" draggable={false} fetchPriority={priority ? "high" : undefined} className="pointer-events-none block h-full w-auto max-w-none" />
    </button>
  );
}
