import { portfolio, stats } from "@/lib/data";
import { getLatestVideo } from "@/lib/live";
import { ago, compact, duration } from "@/lib/format";
import { projects } from "@/lib/projects";
import { DidierBuddy } from "@/components/DidierBuddy";
import { DidierShopArrow } from "@/components/DidierShopArrow";
import { Footer } from "@/components/Footer";
import { FuzeTile } from "@/components/bento/FuzeTile";
import { PaladiumLogo } from "@/components/bento/PaladiumLogo";
import { DitherImage } from "@/components/fx/DitherImage";
import { VideoTile } from "@/components/bento/VideoTile";
import { ProjectsCard } from "@/components/bento/ProjectsCard";
import { ArrowIcon, CountPill, LinkTile, ThumbStack } from "@/components/bento/Tiles";
import { DitherBars } from "@/components/fx/DitherBars";
import { SocialIcon } from "@/components/bento/SocialIcons";
import { SOCIALS } from "@/lib/socials";

const t = stats.totals;
const email = portfolio.profile.proContact[0];

/**
 * Accueil « one page » : sur desktop (lg+), header + grille + pied de page tiennent exactement
 * dans la hauteur de l'écran, sans défilement. Grille 6 colonnes × 4 rangées qui s'étirent.
 * Sur tablette et mobile, la grille se replie et la page défile normalement.
 */
export default async function Home() {
  // dernière vidéo en direct (flux RSS, rafraîchi toutes les 5 min)
  const { video: latest, now } = await getLatestVideo();
  return (
    <div className="flex flex-col gap-3 px-4 pb-4 pt-24 md:px-6 lg:h-svh lg:min-h-[640px] lg:pb-3 lg:pt-[84px]">
      <div className="bento grid grid-flow-dense grid-cols-2 gap-3 md:auto-rows-[200px] md:grid-cols-4 lg:min-h-0 lg:flex-1 lg:grid-cols-6 lg:grid-rows-4">
        {/* ── Fuze (clic : vrai ↔ chibi) ───────────────────── */}
        <FuzeTile className="col-span-2 min-h-[470px] md:row-span-2 md:min-h-0 lg:col-span-3" />

        {/* ── Nouvelle vidéo (lecture dans la tuile) ───────── */}
        <VideoTile id={latest.id} title={latest.title} thumbnail={latest.thumbnail} ago={ago(latest.publishedAt, now)} duration={latest.durationSec ? duration(latest.durationSec) : ""} views={compact(latest.views)} className="col-span-2 md:row-span-2 lg:col-span-3" />

        {/* ── Paladium : image tramée noir & rouge + logo (couleurs au survol) ── */}
        <LinkTile href="https://paladium-pvp.fr/" label="Paladium (site officiel)" className="col-span-2 min-h-[300px] md:col-span-1 md:row-span-2 md:min-h-0">
          <DitherImage src="/img/paladium_cover.webp" pixel={3} className="absolute inset-0" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <div className="absolute inset-0 grid place-items-center pb-10">
            <PaladiumLogo className="w-[38%] max-w-[120px] text-craie drop-shadow-[0_8px_24px_rgba(0,0,0,.7)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-rotate-6 group-hover:scale-110" />
          </div>
          <div className="absolute inset-x-5 bottom-5">
            <p className="meta !text-white/75">Depuis 2015</p>
            <p className="tile-title mt-1">Paladium</p>
          </div>
        </LinkTile>

        {/* ── Didier (interactif) ──────────────────────────── */}
        <section data-has-sticker className="tile col-span-1 flex min-h-[300px] flex-col justify-between p-5 md:row-span-2 md:min-h-0">
          <p className="tile-title !text-xl">Didier</p>
          {/* Flèche de coin : la peluche sur FuzeShop (Napolidier quand il est en Napolidier) */}
          <DidierShopArrow />
          <DidierBuddy className="mx-auto w-[92%]" />
        </section>

        {/* ── Vidéos ───────────────────────────────────────── */}
        <LinkTile href="/videos" label="Toutes les vidéos" className="flex min-h-[200px] flex-col justify-between p-5 lg:min-h-0">
          <div className="flex flex-1 items-center pt-3 lg:pt-0">
            <ThumbStack thumbs={stats.topVideos.slice(0, 3).map((v) => v.thumbnail ?? "")} className="w-[62%]" />
          </div>
          <div className="flex items-center gap-2">
            <p className="tile-title !text-xl">Vidéos</p>
            <CountPill n={t.videos} />
          </div>
        </LinkTile>

        {/* ── Chiffres ─────────────────────────────────────── */}
        <LinkTile href="/stats" label="Les chiffres" className="col-span-2 flex min-h-[240px] flex-col gap-5 p-5 md:col-span-1 lg:row-span-2 lg:min-h-0">
          <div className="pr-10">
            <p className="tile-title !text-xl">Chiffres</p>
            <p className="meta mt-1 md:max-lg:hidden">Vues par année</p>
          </div>
          {/* Vues par année, en tramage (même trame que Paladium) */}
          <DitherBars data={stats.byYear.map(({ year, views }) => ({ year, views }))} className="min-h-28 flex-1 md:max-lg:min-h-0" />
        </LinkTile>

        {/* ── Contact (la tuile rouge) : le chibi y vit, posé sur le bord bas ── */}
        <section className="tile group col-span-2 flex min-h-[240px] flex-col justify-between !bg-rouge p-5 text-white lg:row-span-2 lg:min-h-0 lg:p-6">
          <a href={`mailto:${email}`} tabIndex={-1} aria-hidden className="tile-arrow z-10 !bg-white/20 group-hover:!bg-white group-hover:!text-rouge">
            <ArrowIcon external />
          </a>
          <a href={`mailto:${email}`} className="relative z-10 block w-fit max-w-full pr-10">
            <span className="block text-3xl font-bold leading-[1.02] tracking-[-0.04em] lg:text-[2.6rem]">
              On fait un truc
              <br />
              ensemble ?
            </span>
            <span className="ulink mt-2 inline-block max-w-full truncate text-sm text-white/85">{email}</span>
          </a>
          {/* Réseaux : pastilles blanches sur rouge, à gauche du chibi */}
          <ul className="relative z-10 grid w-fit grid-cols-3 gap-1.5">
            {SOCIALS.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.name} className="grid size-8 place-items-center rounded-full bg-white/15 transition-[background-color,color,transform] duration-300 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-white hover:text-rouge">
                  <SocialIcon name={s.name} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
          <img
            src="/img/stickers/chibi-manette-v2.webp"
            alt=""
            className="pointer-events-none absolute bottom-0 right-2 h-[78%] max-w-[50%] origin-bottom object-contain object-right-bottom drop-shadow-[0_10px_30px_rgba(0,0,0,.25)] transition-transform duration-500 ease-[var(--ease-spring)] group-hover:scale-[1.05]"
          />
        </section>

        {/* ── Projets : petite carte vers /projets ─────────── */}
        <ProjectsCard count={projects.length} className="col-span-2 min-h-[200px] md:col-span-4 lg:col-span-1 lg:min-h-0" />

      </div>

      {/* Le pied de page fait partie de l'écran unique */}
      <Footer inline />
    </div>
  );
}
