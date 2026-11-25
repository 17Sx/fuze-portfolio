/** Icônes de réseaux, au trait (même épaisseur que les flèches du site). Versions simplifiées, pas les logos officiels. */
const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function SocialIcon({ name, className = "size-5" }: { name: string; className?: string }) {
  switch (name) {
    case "YouTube":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" {...common} />
          <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
        </svg>
      );
    case "Twitch":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M5 3.5h15v10l-4 4h-4l-3 3v-3H5z" {...common} />
          <path d="M11 8v4M15.5 8v4" {...common} />
        </svg>
      );
    case "Instagram":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" {...common} />
          <circle cx="12" cy="12" r="3.8" {...common} />
          <circle cx="17" cy="7" r="1" fill="currentColor" />
        </svg>
      );
    case "Discord":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M7.5 6.5c3-1.3 6-1.3 9 0 1.6 2.4 2.5 5.2 2.4 8.6-1.3 1.2-2.8 2-4.4 2.4l-1-1.7M8.5 17.5c-1.6-.4-3.1-1.2-4.4-2.4-.1-3.4.8-6.2 2.4-8.6M9.5 16c1.6.5 3.4.5 5 0" {...common} />
          <circle cx="9.3" cy="11.8" r="1.2" fill="currentColor" />
          <circle cx="14.7" cy="11.8" r="1.2" fill="currentColor" />
        </svg>
      );
    case "TikTok":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path d="M13.5 3.5v11.2a3.3 3.3 0 1 1-3.3-3.3" {...common} />
          <path d="M13.5 3.5c.4 2.6 2.2 4.3 4.8 4.5" {...common} />
        </svg>
      );
    case "X":
      // Logo X officiel (forme pleine, d'après Simple Icons, CC0)
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden>
          <path
            fill="currentColor"
            transform="translate(2.4 2.4) scale(0.8)"
            d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
          />
        </svg>
      );
    default:
      return null;
  }
}
