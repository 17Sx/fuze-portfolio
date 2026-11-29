/**
 * Données YouTube « en direct », côté serveur, avec un budget de quota minimal.
 *
 * - Nouvelles vidéos : flux RSS publics des chaînes (15 dernières par chaîne) → 0 unité de quota.
 *   Rafraîchis toutes les 5 min. Le RSS ne donne pas la durée : une vidéo toute neuve n'a pas de
 *   badge de durée jusqu'à la prochaine mise à jour complète des données (scripts/).
 * - Chiffres (abonnés, vues, nombre de vidéos) : 1 appel API `channels.list` pour toutes les chaînes
 *   → 1 unité. Utilisé par Vidéos (abonnés) et Chiffres ; l'accueil n'en a pas besoin (0 quota).
 *   Pire cas en serverless (chaque page relance l'appel à chaque régénération : Vidéos toutes les
 *   5 min, Chiffres toutes les heures) : ~310 unités/jour, soit ~3 % des 10 000 gratuites.
 * - Si YouTube ne répond pas ou si la clé manque : on garde les données JSON générées (le site ne casse jamais).
 *
 * La clé est lue dans la variable d'environnement YT_API_KEY (jamais envoyée au navigateur).
 */
import { cacheLife } from "next/cache";
import { FR_CHANNELS, stats, type Video } from "./data";
import channelsJson from "@/data/channel-videos.json";
import type { ChannelVideos } from "@/app/videos/VideosBrowser";

const staticChannels = channelsJson as ChannelVideos[];
const UA = { "user-agent": "curl/8.7.1", accept: "*/*" }; // sans en-tête client, YouTube peut renvoyer sa page de consentement

type Upload = { id: string; title: string; channel: string; publishedAt: string; views: number; short: boolean };

const decode = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Dernières publications de chaque chaîne française, via RSS (0 quota). */
async function getUploads(): Promise<{ at: string; byChannel: Record<string, Upload[]> }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 }); // 5 min

  const byChannel: Record<string, Upload[]> = {};
  await Promise.all(
    FR_CHANNELS.map(async (name) => {
      const ch = stats.channels.find((c) => c.title === name);
      if (!ch) return;
      try {
        const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${ch.id}`, { headers: UA, redirect: "manual" });
        if (!r.ok) return;
        const xml = await r.text();
        byChannel[name] = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
          id: e.match(/<yt:videoId>([^<]+)/)?.[1] ?? "",
          title: decode(e.match(/<title>([^<]*)/)?.[1] ?? ""),
          channel: name,
          publishedAt: (e.match(/<published>([^<]+)/)?.[1] ?? "").slice(0, 10),
          views: Number(e.match(/views="(\d+)"/)?.[1] ?? 0),
          short: /youtube\.com\/shorts\//.test(e.match(/<link rel="alternate" href="([^"]+)"/)?.[1] ?? ""),
        })).filter((u) => u.id);
      } catch {
        // chaîne ignorée : on gardera ses données JSON
      }
    }),
  );
  return { at: new Date().toISOString(), byChannel };
}

/** Abonnés / vues / nombre de vidéos de toutes les chaînes, via 1 appel API (1 unité de quota). */
async function getNumbers(): Promise<Record<string, { subscribers: number; views: number; videos: number }> | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 }); // 1 h

  const key = process.env.YT_API_KEY;
  if (!key) return null;
  try {
    const ids = stats.channels.map((c) => c.id).join(",");
    const r = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${ids}&key=${key}`);
    if (!r.ok) return null; // quota dépassé, clé invalide… : on garde le JSON
    const j = (await r.json()) as { items?: { id: string; statistics: { subscriberCount?: string; viewCount: string; videoCount: string } }[] };
    const out: Record<string, { subscribers: number; views: number; videos: number }> = {};
    for (const it of j.items ?? []) {
      const title = stats.channels.find((c) => c.id === it.id)?.title;
      if (title) out[title] = { subscribers: +(it.statistics.subscriberCount ?? 0), views: +it.statistics.viewCount, videos: +it.statistics.videoCount };
    }
    return out;
  } catch {
    return null;
  }
}

/** Une publication RSS au format Video du site (durée et miniature reprises du JSON quand on les connaît). */
function toVideo(u: Upload, known: Map<string, Video>): Video {
  const k = known.get(u.id);
  return {
    id: u.id,
    title: u.title,
    channel: u.channel,
    publishedAt: u.publishedAt,
    views: u.views || k?.views || 0,
    likes: k?.likes ?? null,
    comments: k?.comments ?? null,
    durationSec: k?.durationSec ?? 0, // 0 = inconnue (badge masqué)
    url: u.short ? `https://www.youtube.com/shorts/${u.id}` : `https://www.youtube.com/watch?v=${u.id}`,
    thumbnail: k?.thumbnail ?? `https://i.ytimg.com/vi/${u.id}/${u.short ? "hqdefault" : "maxresdefault"}.jpg`,
  };
}

/** Fusionne une liste « dernières » : les publications RSS d'abord, puis le JSON, sans doublon. */
function mergeLatest(fresh: Video[], old: Video[], n: number) {
  const seen = new Set<string>();
  return [...fresh, ...old]
    .filter((v) => (seen.has(v.id) ? false : (seen.add(v.id), true)))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, n);
}

/**
 * Les chaînes de la page Vidéos, avec leurs dernières publications et abonnés à jour.
 * `withNumbers: false` : sans l'appel API (pour les pages qui n'affichent pas les abonnés → 0 quota).
 */
export async function getLiveChannels({ withNumbers = true } = {}): Promise<ChannelVideos[]> {
  const [{ byChannel }, numbers] = await Promise.all([getUploads(), withNumbers ? getNumbers() : null]);
  return staticChannels.map((c) => {
    const uploads = byChannel[c.title];
    const all = [...c.videos.latest, ...c.videos.top, ...c.shorts.latest, ...c.shorts.top];
    const known = new Map(all.map((v) => [v.id, v]));
    const fresh = (uploads ?? []).map((u) => toVideo(u, known));
    const views = new Map(fresh.map((v) => [v.id, v.views]));
    const refresh = (list: Video[]) => list.map((v) => (views.has(v.id) ? { ...v, views: views.get(v.id)! } : v));
    return {
      ...c,
      subscribers: numbers?.[c.title]?.subscribers ?? c.subscribers,
      videos: {
        latest: mergeLatest(fresh.filter((v) => !v.url.includes("/shorts/")), c.videos.latest, c.videos.latest.length),
        top: refresh(c.videos.top),
      },
      shorts: {
        latest: mergeLatest(fresh.filter((v) => v.url.includes("/shorts/")), c.shorts.latest, c.shorts.latest.length),
        top: refresh(c.shorts.top),
      },
    };
  });
}

/** La dernière vidéo (hors shorts) toutes chaînes françaises confondues, pour la tuile de l'accueil. */
export async function getLatestVideo(): Promise<{ video: Video; now: string }> {
  const [channels, { at }] = await Promise.all([getLiveChannels({ withNumbers: false }), getUploads()]);
  const video = channels.flatMap((c) => c.videos.latest).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  return { video, now: at };
}

/** Totaux de toutes les chaînes (abonnés, vues, vidéos) à jour, sinon ceux du JSON. */
export async function getLiveTotals() {
  const numbers = await getNumbers();
  if (!numbers || Object.keys(numbers).length < stats.channels.length) return { subscribers: stats.totals.subscribers, views: stats.totals.views, videos: stats.totals.videos };
  const sum = (k: "subscribers" | "views" | "videos") => Object.values(numbers).reduce((n, c) => n + c[k], 0);
  return { subscribers: sum("subscribers"), views: sum("views"), videos: sum("videos") };
}

/** Abonnés par chaîne (titre → abonnés), à jour si possible, sinon ceux du JSON. */
export async function getLiveSubscribers(): Promise<Record<string, number>> {
  const numbers = await getNumbers();
  return Object.fromEntries(stats.channels.map((c) => [c.title, numbers?.[c.title]?.subscribers ?? c.subscribers]));
}
