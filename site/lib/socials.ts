import { stats } from "./data";

/** Réseaux de Fuze (chiffres : API YouTube pour YouTube, relevés publics pour le reste — 25/11/2026). */
export const SOCIALS = [
  { name: "YouTube", n: stats.totals.subscribers as number | null, href: "https://www.youtube.com/@FuzeIII" },
  { name: "Twitch", n: 408270, href: "https://twitch.tv/FuzeIII" },
  { name: "Instagram", n: 202217, href: "https://www.instagram.com/fuzeiii_hd/" },
  { name: "Discord", n: 97988, href: "https://discord.gg/fuzeiii" },
  { name: "TikTok", n: null, href: "https://www.tiktok.com/@fuzeiii_yt" },
  { name: "X", n: null, href: "https://x.com/FuzeIII" },
];
