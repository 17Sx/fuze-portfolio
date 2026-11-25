import Link from "next/link";
import type { ReactNode } from "react";

/** En-tête des pages secondaires : retour à l'accueil, titre lisible (pas géant), une ligne de contexte. */
export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6 pb-10 pt-24">
      <div>
        <Link href="/" className="meta ulink !text-craie">
          ← Accueil
        </Link>
        <h1 className="mt-6 text-[clamp(2.6rem,5vw,4rem)] font-bold leading-none tracking-[-0.05em]">{title}</h1>
        {sub && <p className="mt-3 text-lg text-gris">{sub}</p>}
      </div>
      {children}
    </header>
  );
}
