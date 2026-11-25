// Vidéos par chaîne (chaînes françaises) pour la page /videos du site.
// Entrée : data/youtube.json (brut API) + data/stats.json (avatars, bannières, abonnés).
// Sortie : data/channel-videos.json — pour chaque chaîne : ses infos, ses vidéos et ses shorts
//          (dernières + plus vues pour chacun).
// Usage : node scripts/build_channel_videos.mjs   (puis, dans site/ : npm run data:sync)
//
// Short ou vidéo ? Jusqu'à 60 s c'est forcément un short ; au-delà de 3 min, forcément une vidéo.
// Entre les deux (les shorts peuvent durer 3 min depuis 2024), on demande à YouTube :
// https://www.youtube.com/shorts/ID répond 200 pour un short, et redirige pour une vidéo classique.
// Les réponses sont gardées dans data/shorts-check.json pour ne pas redemander.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const yt = JSON.parse(readFileSync(new URL("../data/youtube.json", import.meta.url)));
const stats = JSON.parse(readFileSync(new URL("../data/stats.json", import.meta.url)));
const CACHE = new URL("../data/shorts-check.json", import.meta.url);
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE)) : {};

const FR = ["Fuze III", "Fiouze", "Capitaine Quiz", "Fuzay²", "Fuze Shorts", "Fuze Clips", "Ninjaxx & Fuze"];

async function isShort(v) {
  if (v.durationSec <= 60) return true;
  if (v.durationSec > 180) return false;
  if (!(v.id in cache)) {
    // en-tête client neutre : sans lui, YouTube renvoie vers sa page de consentement (302) au lieu de répondre
    const r = await fetch(`https://www.youtube.com/shorts/${v.id}`, { method: "HEAD", redirect: "manual", headers: { "user-agent": "curl/8.7.1", accept: "*/*" } });
    const loc = r.headers.get("location") ?? "";
    if (r.status === 200) cache[v.id] = true; // c'est bien un short
    else if (r.status === 303 && loc.includes("/watch")) cache[v.id] = false; // redirigé vers une vidéo classique
    else throw new Error(`Réponse inattendue pour ${v.id} : ${r.status} ${loc.slice(0, 80)}`);
  }
  return cache[v.id];
}

const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const byDate = (a, b) => b.publishedAt.localeCompare(a.publishedAt);
const byViews = (a, b) => b.views - a.views;

const out = [];
for (const name of FR) {
  const ch = stats.channels.find((c) => c.title === name);
  const all = yt.videos.filter((v) => v.channel === name && !v.isLive);
  const shorts = [];
  const videos = [];
  for (const v of all) ((await isShort(v)) ? shorts : videos).push(v);

  const pick = (short) => (v) => ({
    id: v.id,
    title: v.title,
    channel: v.channel,
    publishedAt: v.publishedAt.slice(0, 10),
    views: v.views,
    likes: v.likes,
    comments: v.comments,
    durationSec: v.durationSec,
    url: short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`,
    thumbnail: v.thumbnail,
  });
  // une chaîne sans vidéo classique : 10 shorts ; sinon une rangée de 5 sous les vidéos
  const nShorts = videos.length ? 5 : 10;
  out.push({
    slug: slug(name),
    title: name,
    handle: ch.handle,
    avatar: ch.avatar,
    banner: ch.banner ?? null,
    subscribers: ch.subscribers,
    videos: {
      latest: [...videos].sort(byDate).slice(0, 9).map(pick(false)), // la 1re est mise en avant
      top: [...videos].sort(byViews).slice(0, 8).map(pick(false)),
    },
    shorts: {
      latest: [...shorts].sort(byDate).slice(0, nShorts).map(pick(true)),
      top: [...shorts].sort(byViews).slice(0, nShorts).map(pick(true)),
    },
  });
  console.log(`${name}: ${videos.length} vidéos, ${shorts.length} shorts`);
}

writeFileSync(CACHE, JSON.stringify(cache, null, 1));
writeFileSync(new URL("../data/channel-videos.json", import.meta.url), JSON.stringify(out, null, 1));
