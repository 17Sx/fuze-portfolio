import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import channelsJson from "@/data/channel-videos.json";
import { VideosBrowser, type ChannelVideos } from "./VideosBrowser";

export const metadata: Metadata = {
  title: "Vidéos",
  description: "Les vidéos de Fuze III, chaîne par chaîne : Fuze III, Fiouze, Capitaine Quiz, Fuzay², Fuze Shorts, Fuze Clips.",
};

/** Données générées par scripts/build_channel_videos.mjs (puis npm run data:sync). */
const channels = channelsJson as ChannelVideos[];

export default function VideosPage() {
  return (
    <div className="px-4 pb-24 md:px-6">
      <PageHead title="Vidéos" />
      <VideosBrowser channels={channels} />
    </div>
  );
}
