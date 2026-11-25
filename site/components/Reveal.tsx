"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/** Pose la classe .in quand l'élément entre dans l'écran (déclenche .rise-mask / .fade-up). */
export function Reveal({ as: Tag = "div", className = "", children, threshold = 0.2 }: { as?: ElementType; className?: string; children: ReactNode; threshold?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setIn(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return (
    <Tag ref={ref} className={`${className} ${inView ? "in" : ""}`}>
      {children}
    </Tag>
  );
}

/** Titre qui monte ligne par ligne. */
export function RiseTitle({ lines, className = "", as = "h2" }: { lines: ReactNode[]; className?: string; as?: ElementType }) {
  return (
    <Reveal as={as} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="rise-mask">
          <span>{l}</span>
        </span>
      ))}
    </Reveal>
  );
}
