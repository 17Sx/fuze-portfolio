"use client";

import { useEffect, useRef, useState } from "react";
import { compact, full } from "@/lib/format";

const FORMATS = { compact, full } as const;

/**
 * Chiffre qui défile jusqu'à sa valeur quand il entre à l'écran.
 * Le rendu serveur affiche directement la valeur finale (sans JS, rien ne manque).
 */
export function CountUp({ value, format = "compact", suffix = "" }: { value: number; format?: keyof typeof FORMATS; suffix?: string }) {
  const [n, setN] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / 1400);
        setN(Math.round(value * (1 - Math.pow(1 - k, 4))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      setN(0);
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} className="tnum">
      {FORMATS[format](n)}
      {suffix}
    </span>
  );
}
