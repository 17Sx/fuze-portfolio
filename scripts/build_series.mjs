// Regroupe les playlists YouTube en séries, saison par saison → data/series.json
// Usage : node scripts/build_series.mjs  (après fetch_youtube.mjs)
import { readFile, writeFile } from "node:fs/promises";

const yt = JSON.parse(await readFile("data/youtube.json", "utf8"));
const vmap = new Map(yt.videos.map((v) => [v.id, v]));
const chan = Object.fromEntries(yt.channels.map((c) => [c.id, c.title]));
const MAIN = new Set(["Fuze III", "Fiouze", "Fuzay²"]); // pas les doublages

// Chaque série : quelles playlists en font partie, et comment nommer la saison
const SERIES = [
  {
    name: "Paladium",
    desc: "Le let's play de son propre serveur, version après version.",
    match: (t) => /^paladium/i.test(t) && !/bonus/i.test(t),
    label: (t) => {
      const m = t.match(/(?:saison|s)\s*([\d.]+)/i) || t.match(/v\s*([\d.]+)/i);
      if (/^paladium - serveur/i.test(t)) return "S1";
      if (!m) return t;
      if (m[1] === "9.5") return "S9.5"; // « v9.5 » (Fuze III) et « s9.5 » (Fiouze) : la même saison
      return (/v\s*[\d.]+/i.test(t) && !/saison|\bs\s*\d/i.test(t) ? "V" : "S") + m[1];
    },
  },
  {
    name: "Minecraft Moddé",
    desc: "La survie moddée au long cours.",
    match: (t) => /^minecraft modd/i.test(t),
    label: (t, c) => (c === "Fiouze" ? "Fiouze" : (t.match(/(?:saison|s)\s*(\d+)/i)?.[1] ? `S${t.match(/(?:saison|s)\s*(\d+)/i)[1]}` : "S1")),
  },
  {
    name: "Admin Series",
    desc: "Fuze modère Paladium, en caméra cachée.",
    match: (t) => /^admin series/i.test(t),
    label: (t, c) => (c === "Fiouze" ? "Fiouze" : /v9/i.test(t) ? "V9" : t.match(/saison (\d+)/i)?.[1] ? `S${t.match(/saison (\d+)/i)[1]}` : "S1-2"),
  },
  {
    name: "Géopolitique",
    desc: "EarthMC, EarthNG puis NationsGlory : des pays, des guerres, des bans.",
    match: (t) => /^(earthmc|earthng - saison|nationsglory saison)/i.test(t),
    label: (t) => (/le monde entier/i.test(t) ? "EarthMC S1" : /earthmc/i.test(t) ? "EarthMC S2" : /earthng/i.test(t) ? "EarthNG S3" : "NationsGlory S4"),
    extra: { label: "EarthNG S4", search: /EarthNG S4/ },
  },
  {
    name: "RedWood",
    desc: "Les débuts, sur le serveur RedWood.",
    match: (t) => /redwood/i.test(t),
    label: (t) => (/moddé/i.test(t) ? "Moddé" : t.match(/\b(I{1,3})\b/)?.[1] ?? t),
  },
  {
    name: "Wars",
    desc: "Les duels de constructions entre youtubeurs.",
    match: (t, c) => /wars/i.test(t) && !/skywars/i.test(t) && c === "Fuze III",
    label: (t) => t.replace(/ - saison \d+| IV$/i, "").trim(),
  },
];

const season = (label, ids) => {
  const vs = ids.map((id) => vmap.get(id)).filter(Boolean);
  if (!vs.length) return null;
  const dates = vs.map((v) => v.publishedAt).sort();
  const top = vs.reduce((a, b) => (b.views > a.views ? b : a));
  return { label, videos: vs.length, views: vs.reduce((s, v) => s + v.views, 0), from: dates[0].slice(0, 10), to: dates.at(-1).slice(0, 10), thumb: top.thumbnail, ids };
};

const out = [];
for (const s of SERIES) {
  const bucket = new Map();
  for (const p of yt.playlists) {
    const c = chan[p.channelId];
    if (!MAIN.has(c) || !s.match(p.title, c)) continue;
    const label = s.label(p.title, c);
    const prev = bucket.get(label);
    const ids = [...new Set([...(prev?.ids ?? []), ...p.videoIds])];
    bucket.set(label, { ids, url: prev?.url ?? `https://www.youtube.com/playlist?list=${p.id}` });
  }
  if (s.extra) {
    const ids = yt.videos.filter((v) => s.extra.search.test(v.title) && MAIN.has(v.channel)).map((v) => v.id);
    if (ids.length) bucket.set(s.extra.label, { ids, url: `https://www.youtube.com/watch?v=${ids.at(-1)}` });
  }
  const seasons = [...bucket.entries()]
    .map(([label, b]) => ({ ...season(label, b.ids), url: b.url }))
    .filter((x) => x.label)
    .sort((a, b) => a.from.localeCompare(b.from))
    .map(({ ids, ...rest }) => rest);
  if (!seasons.length) continue;
  const views = seasons.reduce((a, x) => a + x.views, 0);
  const best = seasons.reduce((a, b) => (b.views > a.views ? b : a));
  out.push({ name: s.name, desc: s.desc, views, videos: seasons.reduce((a, x) => a + x.videos, 0), from: seasons[0].from, to: seasons.at(-1).to, thumb: best.thumb, seasons });
}

out.sort((a, b) => b.views - a.views);
await writeFile("data/series.json", JSON.stringify(out, null, 2));
for (const s of out) console.log(s.name.padEnd(16), String(s.seasons.length).padStart(2), "saisons", s.seasons.map((x) => x.label).join(" · "));
