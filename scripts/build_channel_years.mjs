// Vues et durée publiée par année, chaîne par chaîne et par type (vidéo, live, short),
// pour le graphique filtrable de la page Chiffres.
// Entrée : data/youtube.json (brut API) + data/shorts-check.json (cache de build_channel_videos).
// Sortie : data/channel-years.json. Pas d'appel réseau : tout vient des données déjà récupérées.
// Usage : node scripts/build_channel_years.mjs   (puis, dans site/ : npm run data:sync)
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const yt = JSON.parse(readFileSync(new URL("../data/youtube.json", import.meta.url)));
const CACHE = new URL("../data/shorts-check.json", import.meta.url);
const shortsCache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE)) : {};

// chaînes affichées une à une ; les six chaînes de doublage sont regroupées en une seule entrée
const MAIN = ["Fuze III", "Fiouze", "Capitaine Quiz", "Fuzay²", "Fuze Shorts", "Fuze Clips", "Ninjaxx & Fuze"];
const DUBS = "Doublages";

// même règle que build_channel_videos : ≤ 60 s short, > 3 min vidéo, entre les deux le cache (sinon #shorts)
const isShort = (v) =>
  v.durationSec <= 60 ? v.durationSec > 0 : v.durationSec > 180 ? false : shortsCache[v.id] ?? /#shorts?/i.test(v.title + v.tags.join(" "));
const typeOf = (v) => (v.isLive ? "live" : isShort(v) ? "short" : "video");

const yearOf = (v) => +v.publishedAt.slice(0, 4);
const first = Math.min(...yt.videos.map(yearOf));
const last = Math.max(...yt.videos.map(yearOf));
const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);

/** { video|live|short : { views: [par année], minutes: [par année] } } (minutes entières : les totaux tombent juste) */
function build(videos) {
  const out = {};
  for (const t of ["video", "live", "short"]) {
    const vs = videos.filter((v) => typeOf(v) === t);
    out[t] = {
      views: years.map((y) => vs.filter((v) => yearOf(v) === y).reduce((n, v) => n + v.views, 0)),
      minutes: years.map((y) => Math.round(vs.filter((v) => yearOf(v) === y).reduce((n, v) => n + v.durationSec, 0) / 60)),
    };
  }
  return out;
}

const out = {
  years,
  channels: [
    ...MAIN.map((title) => ({ title, ...build(yt.videos.filter((v) => v.channel === title)) })),
    { title: DUBS, ...build(yt.videos.filter((v) => !MAIN.includes(v.channel))) },
  ],
};

writeFileSync(new URL("../data/channel-years.json", import.meta.url), JSON.stringify(out));
const tot = (k) => out.channels.reduce((n, c) => n + ["video", "live", "short"].reduce((m, t) => m + c[t][k].reduce((a, b) => a + b, 0), 0), 0);
console.log(`${years[0]}–${years.at(-1)} · ${out.channels.length} entrées · ${tot("views").toLocaleString("fr-FR")} vues · ${Math.round(tot("minutes") / 60)} h`);
