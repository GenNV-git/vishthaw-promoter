'use client';

import Image from '@/components/ui/Img';
import { cn } from '@/lib/utils/cn';
import { platformName, type VideoItem } from '@/lib/videos';

/**
 * VIDEO CARD - the video's own cover with a play button. Nothing from YouTube
 * or Instagram loads until it is clicked; the click opens the video modal.
 * The box keeps the video's shape (16:9 or 9:16) before the cover arrives,
 * so nothing on the page jumps.
 */
export function VideoCard({
  video,
  onOpen,
  sizes,
  priority,
  className,
}: {
  video: VideoItem;
  onOpen: (video: VideoItem, from: HTMLElement) => void;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const wide = video.aspectRatio === '16:9';
  return (
    <button
      type="button"
      onClick={(e) => onOpen(video, e.currentTarget)}
      aria-label={`Play video: ${video.title} (${platformName(video.platform)})`}
      className={cn(
        'group relative block w-full overflow-hidden rounded-xl bg-sand-100 ring-1 ring-navy-900/10 transition-shadow duration-300 hover:shadow-[0_18px_36px_-24px_rgba(13,40,68,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
        wide ? 'aspect-video' : 'aspect-[9/16]',
        className,
      )}
    >
      <Image
        src={video.poster}
        alt={video.posterAlt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]"
      />
      <span aria-hidden className="absolute inset-0 bg-navy-950/0 transition-colors duration-300 group-hover:bg-navy-950/10" />
      {/* play button: big enough to cover the play mark printed on reel covers, never under 44 px */}
      <span
        aria-hidden
        className={cn(
          'absolute left-1/2 top-1/2 grid aspect-square -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-600 shadow-[0_10px_24px_-8px_rgba(13,40,68,0.55)] transition-transform duration-300 motion-safe:group-hover:scale-105',
          wide ? 'w-14 sm:w-16' : 'w-[30%] min-w-11 max-w-16',
        )}
      >
        <svg viewBox="0 0 24 24" className="ml-[8%] h-[42%] w-[42%]" fill="currentColor">
          <path d="M7 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
        </svg>
      </span>
    </button>
  );
}
