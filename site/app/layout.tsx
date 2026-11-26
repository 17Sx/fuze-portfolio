import type { Metadata } from "next";
import { Geist, Geist_Mono, Silkscreen } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FooterGate } from "@/components/FooterGate";
import { DebugOverlay } from "@/components/DebugOverlay";
import { EasterEggs } from "@/components/EasterEggs";
import { BackgroundFx } from "@/components/fx/BackgroundFx";
import { ChibiPeek } from "@/components/ChibiPeek";
import { stats } from "@/lib/data";

/** « Jour N » de l'écran F3 : jours écoulés depuis la première vidéo (à la date du relevé). */
const DAYS = Math.floor((Date.parse(stats.fetchedAt) - Date.parse(stats.totals.firstUpload)) / 86_400_000);

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], weight: ["300", "400", "500", "700", "900"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], weight: "400" });
const silkscreen = Silkscreen({ variable: "--font-silkscreen", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: "Fuze III", template: "%s — Fuze III" },
  description: "J'ai des idées débiles, et je les documente ici. Vidéaste, créateur de Paladium.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geist.variable} ${geistMono.variable} ${silkscreen.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-craie focus:px-3 focus:py-2 focus:text-noir">
          Aller au contenu
        </a>
        <BackgroundFx />
        <Header />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <FooterGate>
          <Footer />
        </FooterGate>
        <ChibiPeek />
        <DebugOverlay days={DAYS} />
        <EasterEggs />
      </body>
    </html>
  );
}
