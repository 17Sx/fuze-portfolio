import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Ce site n'est pas officiel : c'est un projet de fan, pas le site de Fuze III.",
};

/**
 * Mentions légales, un peu trolls mais claires : le site n'est PAS officiel.
 * Le minimum légal (LCEN) y est : éditeur, hébergeur, propriété, données.
 */
const BLOCKS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Qui a fait ça ?",
    body: (
      <>
        Un fan, développeur, avec beaucoup trop de temps libre : <A href="https://17sx.me/?ref=fuze">17SX</A>. Le site est une proposition, faite après que Fuze a dit qu&apos;il n&apos;avait pas de site à son nom. Personne ne l&apos;a
        commandé, personne ne l&apos;a validé.
      </>
    ),
  },
  {
    title: "Et Fuze, il en pense quoi ?",
    body: <>Aucune idée. Pour l&apos;instant, rien n&apos;est officiel : ni le site, ni le nom de domaine, ni les blagues. Si un jour ça le devient, cette page changera (et on fera la fête).</>,
  },
  {
    title: "Ce qui appartient à qui",
    body: (
      <>
        Fuze III, Didier, Paladium, les vidéos, miniatures, logos et couvertures appartiennent à leurs propriétaires respectifs (Fuze III et ses sociétés, Soleil pour les BD…). Ils sont utilisés ici pour présenter son travail, sans
        prétendre parler en son nom.
      </>
    ),
  },
  {
    title: "Les chiffres",
    body: <>Ils viennent de YouTube (API officielle et flux publics des chaînes), mis à jour automatiquement. Ils peuvent avoir quelques minutes de retard. Didier, lui, a toujours raison.</>,
  },
  {
    title: "Tes données",
    body: (
      <>
        Pas de cookies, pas de pub, pas de pistage. Seul un identifiant anonyme et temporaire est gardé dans ton navigateur (le temps de l&apos;onglet) pour compter les visiteurs dans l&apos;écran F3. Rien n&apos;est revendu, il n&apos;y a
        rien à revendre.
      </>
    ),
  },
  {
    title: "Hébergement",
    body: <>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — vercel.com.</>,
  },
  {
    title: "Un problème ?",
    body: (
      <>
        Fuze, son équipe ou un ayant droit veut qu&apos;un élément soit retiré, ou le site entier ? Pas de souci, ce sera fait sans discuter : un message via <A href="https://17sx.me/?ref=fuze">17sx.me</A> suffit.
      </>
    ),
  },
];

function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="ulink text-craie">
      {children}
    </a>
  );
}

export default function MentionsLegales() {
  return (
    <div className="px-4 pb-24 md:px-6">
      <PageHead title="Mentions légales" />

      <div className="bento grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* ── Le message principal ─────────────────────────────── */}
        <section data-has-sticker className="tile col-span-full flex min-h-[300px] flex-col justify-between !bg-rouge p-6 text-white md:min-h-[340px] md:p-8">
          <span className="cartouche stamp self-start !bg-noir">Pas officiel</span>
          <div className="relative z-10 max-w-[62%] max-md:max-w-full">
            <p className="text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[0.92] tracking-[-0.05em]">Ce site n&apos;est pas officiel.</p>
            <p className="mt-4 max-w-md text-lg leading-snug text-white/85">C&apos;est un projet de fan. Fuze n&apos;a rien demandé, rien validé, et ne le sait peut-être même pas encore.</p>
          </div>
          {/* Didier confirme (sticker libre) */}
          <figure aria-hidden className="pointer-events-none absolute bottom-6 right-8 w-[26%] max-w-[220px] max-md:hidden">
            <span className="bubble !relative mb-3 ml-auto block w-max -rotate-3" data-on="true">
              Je confirme.
            </span>
            <img src="/img/stickers/didier.webp" alt="" className="w-full rotate-[6deg] drop-shadow-[0_24px_36px_rgba(0,0,0,0.45)]" />
          </figure>
        </section>

        {/* ── Le reste, en petites tuiles ──────────────────────── */}
        {BLOCKS.map((b, i) => (
          // la dernière tuile (retrait) prend toute la largeur : elle referme la page
          <section key={b.title} className={`tile p-6 md:p-7 ${i === BLOCKS.length - 1 ? "md:col-span-2" : ""}`}>
            <h2 className="text-xl font-semibold tracking-[-0.025em]">{b.title}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-craie/75">{b.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
