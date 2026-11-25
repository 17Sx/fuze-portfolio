/**
 * Pied de page discret : une ligne, sans fond. Seules les mentions légales sont obligatoires (LCEN).
 * Les réseaux sont dans la tuile Contact de l'accueil.
 * `inline` : intégré à l'écran unique de l'accueil.
 * Sur les autres pages, marge à droite : c'est la place du chibi « remonter » (ChibiPeek), qui reste en bas.
 */
export function Footer({ inline = false }: { inline?: boolean }) {
  return (
    <footer className={inline ? "shrink-0 px-1" : "pb-5 pl-5 pr-36 pt-10 md:pl-7 md:pr-52"}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="meta !text-craie/35">© 2026 Fuze III</p>
        <p className="meta flex flex-wrap items-baseline gap-x-4 gap-y-1 !text-craie/35">
          <a href="/mentions-legales" className="ulink whitespace-nowrap transition-colors hover:text-craie">
            Mentions légales
          </a>
          {/* Crédit très discret : seul « @17SX » est un lien */}
          <span className="whitespace-nowrap !normal-case !tracking-normal text-craie/20">
            fait par{" "}
            <a href="https://17sx.me/?ref=fuze" target="_blank" rel="noreferrer" className="ulink transition-colors hover:text-craie">
              @17SX
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
