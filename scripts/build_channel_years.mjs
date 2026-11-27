// Vues par année de publication, chaîne par chaîne (pour les graphiques de la page Chiffres).
// Entrée : data/youtube.json (brut API). Sortie : data/channel-years.json.
// Pas d'appel à l'API : tout vient des données déjà récupérées.
// Usage : node scripts/build_channel_years.mjs   (puis, dans site/ : npm run data:sync)
import { readFileSync, writeFileSync } from "node:fs";

const yt = JSON.parse(readFileSync(new URL("../data/youtube.json", import.meta.url)));

// chaînes affichées une à une ; les doublages sont seulement comptés dans le total
const MAIN = ["Fuze III", "Fiouze", "Capitaine Quiz", "Fuzay²", "Fuze Shorts", "Fuze Clips", "Ninjaxx & Fuze"];

const yearOf = (v) => +v.publishedAt.slice(0, 4);
const first = Math.min(...yt.videos.map(yearOf));
const last = Math.max(...yt.videos.map(yearOf));
const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);

const perYear = (videos) => years.map((y) => videos.filter((v) => yearOf(v) === y).reduce((n, v) => n + v.views, 0));

const out = {
  years,
  total: perYear(yt.videos), // toutes les chaînes, doublages compris
  channels: MAIN.map((title) => ({ title, views: perYear(yt.videos.filter((v) => v.channel === title)) })),
};

writeFileSync(new URL("../data/channel-years.json", import.meta.url), JSON.stringify(out));
console.log(`${years[0]}–${years.at(-1)} · ${out.channels.length} chaînes · total ${out.total.reduce((a, b) => a + b, 0).toLocaleString("fr-FR")} vues`);
