/**
 * PROJECT VIDEOS - the one place the site's videos are listed (home page
 * "Explore before you visit" and the Videos tab of a project's gallery).
 *
 * Every link was checked on 14 Dec 2026: the YouTube film is on Vishthaw's
 * own channel (Vishthaw Builders and Promoter) and allows embedding; the three
 * reels are on @vishthaw_green_paradise. Titles are the videos' own titles /
 * the first line of each reel's caption. Posters are the videos' own covers
 * (the YouTube thumbnail and each reel's cover image), saved in
 * public/img/videos - no video files are downloaded.
 *
 * The film opens at 73 s (the timestamp in the link supplied). To play it
 * from the start, set startSeconds to 0.
 */

export type VideoPlatform = 'youtube' | 'instagram';

export type VideoItem = {
  id: string;
  platform: VideoPlatform;
  /** The page on YouTube / Instagram: also the "Watch on ..." fallback link. */
  sourceUrl: string;
  /** Player address (YouTube, privacy-enhanced domain). */
  embedUrl?: string;
  /**
   * The reel's own video file on this site (public/videos/...). With it the reel
   * plays right here on one tap, on every phone; without it the reel falls back
   * to Instagram's embed, which on phones only offers "Watch on Instagram".
   */
  videoSrc?: string;
  title: string;
  /** For Google's video results (YouTube only): a short English summary, upload date and length. */
  description?: string;
  uploadDate?: string;
  duration?: string;
  poster: string;
  posterAlt: string;
  posterSize: { w: number; h: number };
  aspectRatio: '16:9' | '9:16';
  startSeconds?: number;
  projectSlug: string;
};

export type ProjectVideos = { featured: VideoItem; reels: VideoItem[] };

const YT_ID = 'Vfcg1h_cVHc';
const YT_START = 73;

const GREEN_PARADISE: ProjectVideos = {
  featured: {
    id: 'gp-film',
    platform: 'youtube',
    sourceUrl: `https://www.youtube.com/watch?v=${YT_ID}&t=${YT_START}s`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${YT_ID}?start=${YT_START}`,
    title: 'Mahindra World City அருகே DTCP Approved Plots & Villas | Chengalpattu Growth Corridor Explained',
    description:
      'A walk through Vishthaw Green Paradise, DTCP approved villa plots near GST Road and Mahindra World City, and why the Chengalpattu growth corridor is drawing families and investors.',
    uploadDate: '2026-01-04T23:07:08-08:00',
    duration: 'PT3M14S',
    poster: '/img/videos/project-film.webp',
    posterAlt: "Video cover: GST Road's fastest growing area, premium residential plots by Vishthaw Promoters",
    posterSize: { w: 1280, h: 720 },
    aspectRatio: '16:9',
    startSeconds: YT_START,
    projectSlug: 'green-paradise',
  },
  reels: [
    {
      id: 'gp-reel-1',
      platform: 'instagram',
      sourceUrl: 'https://www.instagram.com/reel/DWgV9aNkSnx/',
      title: 'A plotted address for those who choose wisely',
      poster: '/img/videos/reel-1.jpg',
      posterAlt: 'Reel cover: a Vishthaw guide showing a family around Green Paradise',
      posterSize: { w: 360, h: 640 },
      aspectRatio: '9:16',
      projectSlug: 'green-paradise',
    },
    {
      id: 'gp-reel-2',
      platform: 'instagram',
      sourceUrl: 'https://www.instagram.com/reel/DWWFkqjD1Vx/',
      title: 'Designed for secure, smart land investment',
      poster: '/img/videos/reel-2.jpg',
      posterAlt: 'Reel cover: aerial view of the Green Paradise plots and roads',
      posterSize: { w: 360, h: 640 },
      aspectRatio: '9:16',
      projectSlug: 'green-paradise',
    },
    {
      id: 'gp-reel-3',
      platform: 'instagram',
      sourceUrl: 'https://www.instagram.com/reel/DWayVBYDVep/',
      title: 'Space, privacy and long-term value, together',
      poster: '/img/videos/reel-3.jpg',
      posterAlt: 'Reel cover: aerial view of Green Paradise with a DTCP approved layout stamp',
      posterSize: { w: 360, h: 640 },
      aspectRatio: '9:16',
      projectSlug: 'green-paradise',
    },
  ],
};

const BY_PROJECT: Record<string, ProjectVideos> = { 'green-paradise': GREEN_PARADISE };

/** Videos for a project page, or null when the project has none. */
export function videosForProject(slug: string | undefined): ProjectVideos | null {
  return (slug && BY_PROJECT[slug]) || null;
}

export const HOME_VIDEOS = GREEN_PARADISE;

/** "YouTube" / "Instagram", for labels and the fallback link. */
export const platformName = (p: VideoPlatform) => (p === 'youtube' ? 'YouTube' : 'Instagram');
