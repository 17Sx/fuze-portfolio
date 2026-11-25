import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { getLiveChannels } from "@/lib/live";
import { VideosBrowser } from "./VideosBrowser";

export const metadata: Metadata = {
  title: "Vidéos",
  description: "Les vidéos de Fuze III, chaîne par chaîne : Fuze III, Fiouze, Capitaine Quiz, Fuzay², Fuze Shorts, Fuze Clips, Ninjaxx & Fuze.",
};

/**
 * Base : scripts/build_channel_videos.mjs (puis npm run data:sync).
 * En direct : dernières publications (RSS, 5 min) et abonnés (API, 1 h), voir lib/live.ts.
 */
export default async function VideosPage() {
  const channels = await getLiveChannels();
  return (
    <div className="px-4 pb-24 md:px-6">
      <PageHead title="Vidéos" />
      <VideosBrowser channels={channels} />
    </div>
  );
}
