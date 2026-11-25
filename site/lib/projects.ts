/**
 * Les projets de Fuze, regroupés par catégorie, une image chacun.
 * Les séries YouTube (playlists, saisons) sont sur la page Chiffres, pas ici.
 * Les serveurs où Fuze est seulement joueur n'y figurent pas (ils sont dans les séries).
 */
export const CATEGORIES = ["Serveurs", "Sociétés", "Livres", "Événements"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Project = {
  title: string;
  category: Category;
  role: string;
  period: string;
  active?: boolean;
  description: string;
  link?: string;
  image: string;
  contain?: boolean; // image entière (couverture, logo) plutôt que recadrée
  chips?: string[]; // éditions / tomes regroupés sur une seule carte
};

const yt = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

export const projects: Project[] = [
  // ── Serveurs ──
  { category: "Serveurs", title: "Paladium", role: "Fondateur", period: "Depuis 2015", active: true, description: "Le serveur PvP-Faction moddé, aujourd'hui en V12.", link: "https://paladium-pvp.fr/", image: "/img/paladium_cover.webp" },
  { category: "Serveurs", title: "Recube", role: "Co-fondateur", period: "Depuis 2025", active: true, description: "Paladium × NationsGlory, sous un même toit.", link: "https://recube.gg/", image: "/img/recube.webp" },
  { category: "Serveurs", title: "PokeIsland", role: "Repreneur", period: "Depuis 2026", active: true, description: "Un serveur Cobblemon racheté pour le relancer.", link: "https://pokeisland.fr/", image: "/img/pokeisland.jpg" },

  // ── Sociétés ──
  { category: "Sociétés", title: "FUZE III", role: "Fondateur", period: "Depuis 2016", active: true, description: "La société derrière la chaîne et Paladium.", image: "/img/fuze-avatar.webp" },
  { category: "Sociétés", title: "BlockMedia", role: "Co-fondateur", period: "Depuis 2022", active: true, description: "L'agence des créateurs.", link: "https://blockmedia.fr/", image: "/img/blockmedia.webp" },
  { category: "Sociétés", title: "SandBlock Studios", role: "Co-fondateur", period: "Depuis 2022", active: true, description: "Des jeux Minecraft et Roblox pour les marques.", link: "https://sandblockstudios.com/", image: "/img/sandblock.webp" },
  { category: "Sociétés", title: "FuzeShop", role: "Co-fondateur", period: "Depuis 2025", active: true, description: "Le merch, avec Creator Lab.", link: "https://fuzeshop.fr/", image: "/img/fuzeshop.webp" },
  { category: "Sociétés", title: "Invader Bar", role: "Co-fondateur", period: "Depuis 2023", active: true, description: "Bar gaming rétro à Montpellier.", link: "https://invader.bar/", image: "/img/invader-pacman.webp" },

  // ── Livres ──
  { category: "Livres", title: "Fuze & Didier", role: "Co-scénariste", period: "2021 – 2024", description: "La BD, chez Soleil.", link: "https://fuzeshop.fr/collections/bandes-dessinees", image: "/img/bd/7.jpg", contain: true, chips: ["T1", "T2", "T3", "T4", "T5", "T6", "T7"] },
  { category: "Livres", title: "Menace en zone mystère", role: "Co-auteur", period: "2022", description: "Un roman dont tu es le héros.", link: "https://fuzeshop.fr/products/roman-fuze-et-didier-menace-en-zone-mystere", image: "/img/bd/roman.jpg", contain: true },

  // ── Événements ──
  { category: "Événements", title: "Paris en 24 h", role: "Organisateur", period: "2021", description: "100 joueurs reconstruisent Paris.", link: "https://www.youtube.com/watch?v=QPrAaQ6kpLM", image: yt("QPrAaQ6kpLM") },
  { category: "Événements", title: "Londres en 7 jours", role: "Organisateur", period: "2021", description: "200 joueurs, une ville entière.", link: "https://www.youtube.com/watch?v=FMuPApi2RbU", image: yt("FMuPApi2RbU") },
  { category: "Événements", title: "Fuze Tournament", role: "Organisateur", period: "2022 – 2026", description: "Le tournoi Minecraft, sur scène à la Paris Games Week.", link: "https://www.youtube.com/watch?v=_h3Zf3eOWp0", image: yt("_h3Zf3eOWp0"), chips: ["#1 · 2022", "#2 · 2026"] },
];

/**
 * Les livres, un par un (étagère de la section « Livres » de /projets).
 * Liens vérifiés sur FuzeShop le 25/11/2026 — attention, les adresses de la boutique ne suivent pas
 * les numéros de tome (ex. « fuze-didier-tome-2 » est le tome 1).
 * Le roman vient après les tomes : il les prolonge, sans faire partie de la série officielle.
 */
const shop = (handle: string) => `https://fuzeshop.fr/products/${handle}`;
export const BOOKS: { label: string; title: string; cover: string; link: string }[] = [
  { label: "Tome 1", title: "Fuze & Didier, tome 1", cover: "/img/bd/1.jpg", link: shop("fuze-didier-tome-2") },
  { label: "Tome 2", title: "Fuze & Didier, tome 2", cover: "/img/bd/2.webp", link: shop("fuze-didier-tome-3") },
  { label: "Tome 3", title: "Fuze & Didier, tome 3", cover: "/img/bd/3.webp", link: shop("copie-de-fuze-didier-tome-2") },
  { label: "Tome 4", title: "Fuze & Didier, tome 4", cover: "/img/bd/4.jpg", link: shop("fuze-didier-tome-4") },
  { label: "Tome 5", title: "Fuze & Didier, tome 5", cover: "/img/bd/5.jpg", link: shop("copy-of-fuze-didier-tome-5") },
  { label: "Tome 6", title: "Fuze & Didier, tome 6", cover: "/img/bd/6.jpg", link: shop("fuze-didier-tome-5") },
  { label: "Tome 7", title: "Fuze & Didier, tome 7", cover: "/img/bd/7.jpg", link: shop("fuze-didier-tome-7") },
  { label: "Roman", title: "Menace en zone mystère", cover: "/img/bd/roman.jpg", link: shop("roman-fuze-et-didier-menace-en-zone-mystere") },
];
