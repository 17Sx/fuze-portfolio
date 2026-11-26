import type { Metadata } from "next";
import Link from "next/link";
import { DidierBuddy } from "@/components/DidierBuddy";

export const metadata: Metadata = {
  title: "Page introuvable",
};

/**
 * 404 dans la DA : une grande tuile rouge, « 404 » en filigrane, un seul cartouche,
 * et Didier, perdu mais interactif (on peut le lancer, le caresser… comme sur l'accueil).
 */
export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col px-4 pb-6 pt-24 md:px-6 md:pt-28">
      <section data-has-sticker className="tile relative grid flex-1 !bg-rouge text-white md:grid-cols-[1.2fr_1fr]">
        {/* « 404 » géant en filigrane */}
        <span aria-hidden className="pointer-events-none absolute -bottom-[0.18em] -left-[0.04em] select-none text-[clamp(10rem,34vw,30rem)] font-black leading-none tracking-[-0.07em] text-black/15">
          404
        </span>

        <div className="relative flex flex-col justify-between gap-10 p-6 md:p-10">
          <span className="cartouche stamp self-start !bg-noir">Chunk introuvable</span>
          <div>
            <h1 className="text-[clamp(2.6rem,6vw,5.2rem)] font-bold leading-[0.92] tracking-[-0.05em]">Didier s&apos;est perdu.</h1>
            <p className="mt-4 max-w-sm text-lg leading-snug text-white/85">Cette page n&apos;existe pas (ou plus).</p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Link href="/" className="rounded-full bg-craie px-5 py-3 text-sm font-medium text-noir transition-transform duration-300 ease-[var(--ease-spring)] hover:scale-105 active:scale-[.97]">
                Retour à l&apos;accueil
              </Link>
              <Link href="/videos" className="rounded-full bg-black/25 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-black/40">
                Les vidéos
              </Link>
            </div>
          </div>
        </div>

        {/* Didier, perdu mais toujours interactif */}
        <div className="relative flex items-end justify-center p-6 pt-16 md:p-10">
          <DidierBuddy className="w-[min(70%,320px)]" />
        </div>
      </section>
    </div>
  );
}
