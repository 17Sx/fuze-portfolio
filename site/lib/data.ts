import statsJson from "@/data/stats.json";
import portfolioJson from "@/data/fuze-portfolio.json";

export type Video = {
  id: string;
  title: string;
  channel: string;
  publishedAt: string;
  views: number;
  likes: number | null;
  comments: number | null;
  durationSec: number;
  url: string;
  thumbnail?: string;
};

export type Channel = {
  id: string;
  title: string;
  handle: string;
  createdAt: string;
  avatar: string;
  banner?: string;
  subscribers: number;
  views: number;
  videoCount: number;
  likes: number;
  hoursOfContent: number;
  topVideo: Video | null;
};

export type Playlist = {
  id: string;
  title: string;
  channel: string;
  videos: number;
  views: number;
  avgViews: number;
  from?: string;
  to?: string;
  thumbnail?: string;
  url: string;
};

type Stats = {
  fetchedAt: string;
  totals: {
    channels: number;
    subscribers: number;
    views: number;
    videos: number;
    likes: number;
    comments: number;
    hoursOfContent: number;
    firstUpload: string;
    videosOver: { threshold: number; videos: number }[];
  };
  channels: Channel[];
  byYear: { year: number; uploads: number; views: number; shorts: number }[];
  topVideos: Video[];
  topShorts: Video[];
  topPlaylists: Playlist[];
  latestVideos: Video[];
};

export const stats = statsJson as unknown as Stats;
export const portfolio = portfolioJson;

/** Chaînes francophones « historiques » (hors doublages) */
export const FR_CHANNELS = ["Fuze III", "Fiouze", "Fuzay²", "Fuze Shorts", "Fuze Clips", "Capitaine Quiz", "Ninjaxx & Fuze"];
export const isInternational = (c: Pick<Channel, "title">) => !FR_CHANNELS.includes(c.title);

export const mainChannel = stats.channels.find((c) => c.title === "Fuze III")!;
