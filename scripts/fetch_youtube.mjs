// Récupère toutes les stats YouTube de Fuze III via la YouTube Data API v3.
// Usage : node --env-file=.env scripts/fetch_youtube.mjs
// Chaînes : data/channels.json — chaque entrée a soit "id" (UC…), soit "handle" (@…).
// Coût en quota : ~150 unités par lot de 5 chaînes (sur 10 000/jour gratuites).
import { writeFile, mkdir, readFile } from "node:fs/promises";

const KEY = process.env.YT_API_KEY;
if (!KEY || KEY.includes("colle-ta-cle")) throw new Error("YT_API_KEY manquante : renseigne-la dans le fichier .env");

const channelList = JSON.parse(await readFile("data/channels.json", "utf8"));

const api = async (path, params) => {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, v);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${path} ${res.status} ${await res.text()}`);
  return res.json();
};

const isoDur = (d = "") => {
  const m = d.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
  return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0);
};

const out = { fetchedAt: new Date().toISOString(), channels: [], videos: [], playlists: [] };

// 1. Chaînes (les handles @… sont résolus un par un, les ID UC… par lots de 50)
const PART = "snippet,statistics,contentDetails,brandingSettings,topicDetails";
const items = [];
const ids = channelList.filter((c) => c.id).map((c) => c.id);
for (let i = 0; i < ids.length; i += 50) items.push(...((await api("channels", { part: PART, id: ids.slice(i, i + 50).join(",") })).items ?? []));
for (const c of channelList.filter((c) => !c.id && c.handle)) {
  const r = await api("channels", { part: PART, forHandle: c.handle });
  if (!r.items?.length) console.warn(`Introuvable : ${c.handle}`);
  items.push(...(r.items ?? []));
}
for (const c of items) {
  out.channels.push({
    id: c.id,
    title: c.snippet.title,
    handle: c.snippet.customUrl,
    description: c.snippet.description,
    createdAt: c.snippet.publishedAt,
    country: c.snippet.country,
    avatar: c.snippet.thumbnails?.high?.url,
    banner: c.brandingSettings?.image?.bannerExternalUrl,
    subscribers: +c.statistics.subscriberCount,
    views: +c.statistics.viewCount,
    videoCount: +c.statistics.videoCount,
    uploadsPlaylist: c.contentDetails.relatedPlaylists.uploads,
  });
}

// 2. Toutes les vidéos (via la playlist "uploads" de chaque chaîne)
for (const c of out.channels) {
  const ids = [];
  let pageToken;
  do {
    const r = await api("playlistItems", { part: "contentDetails", playlistId: c.uploadsPlaylist, maxResults: 50, ...(pageToken && { pageToken }) });
    ids.push(...r.items.map((i) => i.contentDetails.videoId));
    pageToken = r.nextPageToken;
  } while (pageToken);
  for (let i = 0; i < ids.length; i += 50) {
    const r = await api("videos", { part: "snippet,statistics,contentDetails,liveStreamingDetails", id: ids.slice(i, i + 50).join(",") });
    for (const v of r.items) {
      out.videos.push({
        id: v.id,
        channelId: c.id,
        channel: c.title,
        title: v.snippet.title,
        publishedAt: v.snippet.publishedAt,
        durationSec: isoDur(v.contentDetails.duration),
        views: +(v.statistics.viewCount ?? 0),
        likes: v.statistics.likeCount != null ? +v.statistics.likeCount : null,
        comments: v.statistics.commentCount != null ? +v.statistics.commentCount : null,
        tags: v.snippet.tags ?? [],
        isLive: !!v.liveStreamingDetails,
        thumbnail: v.snippet.thumbnails?.maxres?.url ?? v.snippet.thumbnails?.high?.url,
      });
    }
  }
  console.log(`${c.title}: ${ids.length} vidéos`);
}

// 3. Playlists (séries) + vidéos qu'elles contiennent
for (const c of out.channels) {
  let pageToken;
  do {
    const r = await api("playlists", { part: "snippet,contentDetails", channelId: c.id, maxResults: 50, ...(pageToken && { pageToken }) });
    for (const p of r.items) {
      const videoIds = [];
      let t;
      do {
        const items = await api("playlistItems", { part: "contentDetails", playlistId: p.id, maxResults: 50, ...(t && { pageToken: t }) });
        videoIds.push(...items.items.map((i) => i.contentDetails.videoId));
        t = items.nextPageToken;
      } while (t);
      out.playlists.push({ id: p.id, channelId: c.id, title: p.snippet.title, publishedAt: p.snippet.publishedAt, itemCount: p.contentDetails.itemCount, thumbnail: p.snippet.thumbnails?.high?.url, videoIds });
    }
    pageToken = r.nextPageToken;
  } while (pageToken);
}

await mkdir("data", { recursive: true });
await writeFile("data/youtube.json", JSON.stringify(out, null, 2));
const total = out.channels.reduce((a, c) => ({ subs: a.subs + c.subscribers, views: a.views + c.views }), { subs: 0, views: 0 });
console.log(`OK — ${out.videos.length} vidéos, ${out.playlists.length} playlists, ${total.subs} abonnés cumulés, ${total.views} vues cumulées`);
