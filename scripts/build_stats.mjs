// Calcule les stats du portfolio à partir de data/youtube.json → data/stats.json
// Usage : node scripts/build_stats.mjs
import { readFile, writeFile } from "node:fs/promises";

const yt = JSON.parse(await readFile("data/youtube.json", "utf8"));
const V = yt.videos;
const sum = (a, f) => a.reduce((s, x) => s + (f(x) ?? 0), 0);
const isShort = (v) => v.durationSec > 0 && v.durationSec <= 180 && !v.isLive && /#shorts?/i.test(v.title + v.tags.join(" ")) || v.durationSec > 0 && v.durationSec <= 60;
const pick = (v) => ({ id: v.id, title: v.title, channel: v.channel, publishedAt: v.publishedAt.slice(0, 10), views: v.views, likes: v.likes, comments: v.comments, durationSec: v.durationSec, url: `https://www.youtube.com/watch?v=${v.id}`, thumbnail: v.thumbnail });

const channels = yt.channels
  .map((c) => {
    const vs = V.filter((v) => v.channelId === c.id);
    const sorted = [...vs].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
    return {
      id: c.id, title: c.title, handle: c.handle, createdAt: c.createdAt.slice(0, 10), country: c.country, avatar: c.avatar, banner: c.banner,
      subscribers: c.subscribers, views: c.views, videoCount: c.videoCount,
      likes: sum(vs, (v) => v.likes), comments: sum(vs, (v) => v.comments),
      hoursOfContent: Math.round(sum(vs, (v) => v.durationSec) / 3600),
      firstVideo: sorted[0] && pick(sorted[0]), lastVideo: sorted.at(-1) && pick(sorted.at(-1)),
      topVideo: vs.length ? pick(vs.reduce((a, b) => (b.views > a.views ? b : a))) : null,
    };
  })
  .sort((a, b) => b.subscribers - a.subscribers);

const byYear = {};
for (const v of V) {
  const y = v.publishedAt.slice(0, 4);
  byYear[y] ??= { year: +y, uploads: 0, views: 0, shorts: 0 };
  byYear[y].uploads++; byYear[y].views += v.views; if (isShort(v)) byYear[y].shorts++;
}

const long = V.filter((v) => !isShort(v));
const top = (arr, n = 25) => [...arr].sort((a, b) => b.views - a.views).slice(0, n).map(pick);

const vmap = new Map(V.map((v) => [v.id, v]));
const playlists = yt.playlists
  .map((p) => {
    const vs = p.videoIds.map((id) => vmap.get(id)).filter(Boolean);
    const dates = vs.map((v) => v.publishedAt).sort();
    return { id: p.id, title: p.title, channel: yt.channels.find((c) => c.id === p.channelId)?.title, videos: vs.length, views: sum(vs, (v) => v.views), avgViews: vs.length ? Math.round(sum(vs, (v) => v.views) / vs.length) : 0, from: dates[0]?.slice(0, 10), to: dates.at(-1)?.slice(0, 10), thumbnail: p.thumbnail, url: `https://www.youtube.com/playlist?list=${p.id}` };
  })
  .filter((p) => p.videos > 0)
  .sort((a, b) => b.views - a.views);

const milestonesViews = [1e6, 5e6, 10e6].map((t) => ({ threshold: t, videos: V.filter((v) => v.views >= t).length }));

const out = {
  fetchedAt: yt.fetchedAt,
  totals: {
    channels: channels.length,
    subscribers: sum(channels, (c) => c.subscribers),
    views: sum(channels, (c) => c.views),
    videos: V.length,
    likes: sum(V, (v) => v.likes),
    comments: sum(V, (v) => v.comments),
    hoursOfContent: Math.round(sum(V, (v) => v.durationSec) / 3600),
    firstUpload: [...V].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt))[0]?.publishedAt.slice(0, 10),
    videosOver: milestonesViews,
  },
  channels,
  byYear: Object.values(byYear).sort((a, b) => a.year - b.year),
  topVideos: top(long),
  topShorts: top(V.filter(isShort), 10),
  topPlaylists: playlists.slice(0, 40),
  latestVideos: [...V].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 12).map(pick),
};
await writeFile("data/stats.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify({ totals: out.totals, byYear: out.byYear }, null, 0));
