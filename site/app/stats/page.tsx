import type { Metadata } from "next";
import { isInternational, stats } from "@/lib/data";
import { compact } from "@/lib/format";
import { PageHead } from "@/components/PageHead";
import seriesJson from "@/data/series.json";
import { SocialIcon } from "@/components/bento/SocialIcons";
import { SOCIALS } from "@/lib/socials";
import { ViewsChart, type YearChannel } from "@/components/ViewsChart";
import yearlyJson from "@/data/channel-years.json";
import { CountUp } from "@/components/fx/CountUp";
import { getLiveSubscribers, getLiveTotals } from "@/lib/live";

export const metadata: Metadata = {
  title: "Chiffres",
  description: "Abonnés, vues et chaînes de Fuze III.",
};

type Series = { name: string; views: number; videos: number; from: string; to: string; thumb: string; seasons: { label: string; views: number; videos: number; from: string; url: string }[] };
const series = seriesJson as Series[];

/** Vues et heures par année, chaîne par chaîne et par type (scripts/build_channel_years.mjs). */
const yearly = yearlyJson as { years: number[]; channels: Omit<YearChannel, "avatars">[] };
const handle = (href: string) => (href.includes("discord") ? "Serveur" : "@" + href.replace(/\/$/, "").split("/").pop()!.replace(/^@/, ""));
/** Chaînes principales d'un côté, doublages regroupés de l'autre */
const main = stats.channels.filter((c) => !isInternational(c));
const dubs = stats.channels.filter((c) => isInternational(c));
const chartChannels: YearChannel[] = yearly.channels.map((c) => ({
  ...c,
  avatars: c.title === "Doublages" ? dubs.map((d) => d.avatar) : [stats.channels.find((s) => s.title === c.title)?.avatar ?? ""],
}));
/** heures de contenu : chaînes françaises, doublages exclus (comme le graphique par défaut) */
const hoursOfContent = Math.round(
  yearly.channels
    .filter((c) => c.title !== "Doublages")
    .reduce((n, c) => n + [c.video, c.live, c.short].reduce((m, s) => m + s.minutes.reduce((a, b) => a + b, 0), 0), 0) / 60,
);

/**
 * Page « Chiffres » dans la DA du site, version sobre : bento, un sticker, un seul cartouche rouge,
 * le tramage réservé au graphique des années.
 */
export default async function StatsPage() {
  // abonnés, vues et nombre de vidéos à jour (API, rafraîchis toutes les heures)
  const [live, subs] = await Promise.all([getLiveTotals(), getLiveSubscribers()]);
  return (
    <div className="px-4 pb-24 md:px-6">
      <PageHead title="Les chiffres" />

      <div className="bento grid grid-cols-2 gap-3 md:grid-cols-4">
        {/* ── Héros : abonnés, Fuze posé sur le bord bas ──────── */}
        <section data-has-sticker className="tile col-span-2 flex min-h-[300px] flex-col justify-between !bg-rouge p-6 text-white md:min-h-[340px] md:p-8">
          <img src="/img/stickers/fuze-inquiet-v3.webp" alt="" className="pointer-events-none absolute bottom-0 right-0 h-[56%] max-w-[46%] object-contain object-right-bottom sm:h-[72%] sm:max-w-[60%] md:h-[82%]" />
          <p className="meta relative !text-white/80">Abonnés</p>
          <p className="relative text-[clamp(3.6rem,9vw,7.5rem)] font-bold leading-[0.85] tracking-[-0.06em]">
            <CountUp value={live.subscribers} />
          </p>
        </section>

        {/* ── Les autres chiffres, regroupés ──────────────────── */}
        <section className="tile col-span-2 grid grid-rows-3 divide-y divide-white/[0.06] px-6 md:px-8">
          {[
            { n: <CountUp value={live.views} />, l: "vues cumulées" },
            { n: <CountUp value={live.videos} format="full" />, l: "vidéos" },
            { n: <CountUp value={hoursOfContent} format="full" suffix=" h" />, l: "de contenu" },
          ].map(({ n, l }) => (
            <div key={l} className="flex items-baseline justify-between gap-4 py-5">
              <p className="text-[clamp(2rem,3.6vw,3rem)] font-bold leading-none tracking-[-0.05em]">{n}</p>
              <p className="meta">{l}</p>
            </div>
          ))}
        </section>

        {/* ── Vues ou heures, filtrables : cumulées, ou chaîne par chaîne ── */}
        <section className="tile col-span-2 p-6 md:col-span-4 md:p-8">
          <ViewsChart years={yearly.years} channels={chartChannels} />
        </section>

        {/* ── Réseaux + chaînes, regroupés dans une seule tuile ── */}
        <section className="tile col-span-2 grid gap-10 p-6 md:col-span-4 md:p-8 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <h2 className="tile-title">Réseaux</h2>
            <ul className="mt-5 divide-y divide-white/[0.06]">
              {SOCIALS.map((x) => (x.name === "YouTube" ? { ...x, n: live.subscribers } : x)).map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="group flex items-center gap-3 py-2.5">
                    <span className="grid size-8 place-items-center rounded-full bg-white/[0.06] transition-colors group-hover:bg-craie group-hover:text-noir">
                      <SocialIcon name={s.name} className="size-4" />
                    </span>
                    <span className="flex-1 font-medium">{s.name}</span>
                    <span className={s.n ? "tnum font-bold tracking-[-0.03em]" : "meta"}>{s.n ? compact(s.n) : handle(s.href)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h2 className="tile-title">Chaînes</h2>
            <ul className="mt-5 divide-y divide-white/[0.06]">
              {main.map((c) => (
                <li key={c.id}>
                  <a href={`https://www.youtube.com/${c.handle}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 py-2.5 transition-opacity hover:opacity-70">
                    <img src={c.avatar} alt="" className="size-8 rounded-full" referrerPolicy="no-referrer" />
                    <span className="min-w-0 flex-1 truncate font-medium">{c.title}</span>
                    <span className="tnum w-14 text-right font-bold tracking-[-0.03em]">{compact(subs[c.title] ?? c.subscribers)}</span>
                  </a>
                </li>
              ))}
              {/* les chaînes de doublage, regroupées en une ligne */}
              <li className="flex items-center gap-3 py-2.5">
                <span className="flex -space-x-2">
                  {dubs.slice(0, 3).map((c) => (
                    <img key={c.id} src={c.avatar} alt="" className="size-8 rounded-full ring-2 ring-surface" referrerPolicy="no-referrer" />
                  ))}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">
                  Doublages
                </span>
                <span className="tnum w-14 text-right font-bold tracking-[-0.03em]">{compact(dubs.reduce((n, c) => n + (subs[c.title] ?? c.subscribers), 0))}</span>
              </li>
            </ul>
          </div>
        </section>

        {/* ── Séries : miniature, nom, vues ─────────────────────── */}
        <section className="tile col-span-2 p-6 md:col-span-4 md:p-8">
          <h2 className="tile-title">Les séries</h2>
          <ul className="mt-6 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
            {series.map((s) => (
              <li key={s.name}>
                <a href={s.seasons[0]?.url} target="_blank" rel="noreferrer" className="group block">
                  <span className="block aspect-video overflow-hidden rounded-xl bg-noir">
                    <img src={s.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
                  </span>
                  <span className="mt-3 flex items-baseline justify-between gap-3">
                    <span className="text-lg font-semibold tracking-[-0.025em]">{s.name}</span>
                    <span className="tnum font-bold tracking-[-0.03em]">{compact(s.views)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
