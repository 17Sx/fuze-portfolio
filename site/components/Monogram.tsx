/** Monogramme « f » du merch 2025-26 — ébauche, à remplacer par le vectoriel officiel. */
export function Monogram({ className = "", color = "var(--color-rouge)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 100 120" className={className} role="img" aria-label="Monogramme Fuze">
      <path d="M52 14 C 50 40, 49 70, 50 92 C 51 108, 74 110, 72 92 C 70 78, 54 80, 50 92" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M30 50 C 42 47, 60 46, 74 47" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}
