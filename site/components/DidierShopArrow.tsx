"use client";

import { useEffect, useState } from "react";
import { ArrowIcon } from "@/components/bento/Tiles";

const SHOP = {
  didier: { href: "https://fuzeshop.fr/products/peluche-didier-blockling-1", label: "Commander la peluche Didier sur FuzeShop" },
  napo: { href: "https://fuzeshop.fr/products/napolidier", label: "Commander la peluche Napolidier sur FuzeShop" },
};

/**
 * Flèche de coin de la tuile Didier : la peluche sur FuzeShop.
 * Quand Didier devient Napolidier (événement « didier » envoyé par DidierBuddy), elle mène à la peluche Napolidier.
 */
export function DidierShopArrow() {
  const [napo, setNapo] = useState(false);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<string>).detail;
      if (d === "napo-on") setNapo(true);
      if (d === "napo-off") setNapo(false);
    };
    addEventListener("didier", on);
    return () => removeEventListener("didier", on);
  }, []);
  const s = napo ? SHOP.napo : SHOP.didier;
  return (
    <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label} className="tile-arrow z-10 hover:!bg-craie hover:!text-noir">
      <ArrowIcon external />
    </a>
  );
}
