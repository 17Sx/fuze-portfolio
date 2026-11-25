"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Masque le pied de page global sur l'accueil : il y est intégré à l'écran unique. */
export function FooterGate({ children }: { children: ReactNode }) {
  return usePathname() === "/" ? null : <>{children}</>;
}
