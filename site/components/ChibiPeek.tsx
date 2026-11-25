"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Le chibi passe la tête en bas à droite (sticker ancré en bas : il reste collé au bord de l'écran).
 * Visible après le hero, masqué quand un autre personnage est à l'écran (règle « un sticker par écran »)
 * En bas de page, il reste (c'est le bouton « remonter ») : le pied de page lui laisse la place à droite.
 */
export function ChibiPeek() {
  const pathname = usePathname();
  const [shown, setShown] = useState(false);
  const [up, setUp] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const greeted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const say = (s: string, ms = 2400) => {
    setBubble(s);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setBubble(null), ms);
  };

  useEffect(() => {
    const busy = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? busy.add(e.target) : busy.delete(e.target)));
        update();
      },
      { threshold: 0.15 },
    );
    document.querySelectorAll("[data-has-sticker]").forEach((el) => io.observe(el));
    const update = () => {
      const s = window.scrollY > window.innerHeight * 0.9 && busy.size === 0;
      setShown(s);
      if (s && !greeted.current) {
        greeted.current = true;
        setTimeout(() => {
          setUp(true);
          say("Coucou !");
          setTimeout(() => setUp(false), 900);
        }, 450);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  // Sur l'accueil bento, le chibi vit dans la tuile Contact
  if (pathname === "/") return null;

  return (
    <div
      className="pointer-events-none fixed bottom-0 right-4 z-40 w-28 transition-transform duration-700 ease-[var(--ease-spring)] md:right-10 md:w-36"
      style={{ transform: shown ? (up ? "translateY(8%)" : "translateY(34%)") : "translateY(105%)" }}
    >
      {/* la bulle n'existe que si le chibi est visible (sinon elle resterait seule au bord de l'écran) */}
      <span className="bubble bottom-full right-1/2 mb-1" data-on={bubble && shown ? "true" : "false"} aria-live="polite">
        {bubble}
      </span>
      <button
        type="button"
        aria-label="Remonter en haut de la page"
        tabIndex={shown ? 0 : -1}
        onClick={() => {
          setBubble(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onPointerEnter={() => {
          setUp(true);
          say("On remonte ?");
        }}
        onPointerLeave={() => setUp(false)}
        className="pointer-events-auto block w-full cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-craie"
      >
        <img src="/img/stickers/chibi-manette-v2.webp" alt="" draggable={false} className="block w-full" />
      </button>
    </div>
  );
}
