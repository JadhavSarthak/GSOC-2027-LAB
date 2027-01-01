import mediaData from "@/lib/data/media.json";
import type { MediaItem } from "@/types";

const ALL_MEDIA = mediaData as MediaItem[];

export function getAllMedia(): MediaItem[] {
  return ALL_MEDIA;
}

/**
 * Deterministic daily rotation based on local calendar date (YYYY-MM-DD).
 * Returns today's featured YouTube video and today's featured podcast.
 */
export function getDailyFeaturedMedia(dayOffset = 0): {
  dateLabel: string;
  video: MediaItem;
  podcast: MediaItem;
} {
  const now = new Date();
  now.setDate(now.getDate() + dayOffset);

  // Days since Unix epoch in local calendar
  const dayIndex = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / (1000 * 60 * 60 * 24)
  );

  const videos = ALL_MEDIA.filter((m) => m.type === "video");
  const podcasts = ALL_MEDIA.filter((m) => m.type === "podcast");

  const video = videos[((dayIndex % videos.length) + videos.length) % videos.length];
  const podcast =
    podcasts[((dayIndex % podcasts.length) + podcasts.length) % podcasts.length];

  const dateLabel = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return { dateLabel, video, podcast };
}
