'use client';

import { JsonLd } from '@/components/seo/JsonLd';
import { videoLd } from '@/lib/seo/structured-data';
import { useCallback, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils/cn';
import { platformName, type ProjectVideos, type VideoItem } from '@/lib/videos';
import { VideoCard } from './VideoCard';
import { FilmPlayer } from './FilmPlayer';
import { VideoStage } from './VideoModal';

/**
 * The featured film and the short reels, with the player modal.
 *
 * split (home): film on the left (about 55%), the three reels on the right;
 *   below ~900 px the reels go under the film.
 * stacked (project gallery): film on top, reels underneath.
 * Below 640 px the reels are a swipeable row with the next card peeking in.
 * The film plays right in its card (FilmPlayer); the reels open in a player
 * window (VideoStage). Everything starts loading straight after the page
 * opens, so one tap plays at once.
 */
export function VideoShowcase({ videos, layout = 'split', placement }: { videos: ProjectVideos; layout?: 'split' | 'stacked'; placement: string }) {
  const [open, setOpen] = useState<VideoItem | null>(null);
  const from = useRef<HTMLElement | null>(null);
  const players = useRef(new Map<string, HTMLVideoElement>());
  const split = layout === 'split';

  const onOpen = useCallback(
    (v: VideoItem, el: HTMLElement) => {
      from.current = el;
      // start the reel inside the tap itself: phones only allow sound when play() comes straight from a tap
      const video = players.current.get(v.id);
      if (video) {
        video.currentTime = 0;
        void video.play().catch(() => {});
      }
      setOpen(v);
      trackEvent('video_open', { video_id: v.id, platform: v.platform, placement });
    },
    [placement],
  );
  const onClose = useCallback(() => {
    setOpen(null);
    // back to the card that opened it
    window.setTimeout(() => from.current?.focus(), 0);
  }, []);

  const f = videos.featured;
  const filmLd = videoLd(f);

  return (
    <div className={cn('grid gap-6', split && 'min-[900px]:grid-cols-[1.22fr_1fr] min-[900px]:items-start')}>
      {/* featured film */}
      <div className="min-w-0">
        {filmLd && <JsonLd data={filmLd} />}
        <FilmPlayer
          video={f}
          placement={placement}
          sizes={split ? '(min-width: 1240px) 640px, (min-width: 900px) 52vw, 100vw' : '(min-width: 1024px) 720px, 100vw'}
        />
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="font-semibold text-navy-900">Full project video</p>
          <a
            href={f.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('video_fallback', { video_id: f.id, platform: f.platform, reason: 'link', placement })}
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline sm:min-h-0"
          >
            Watch on {platformName(f.platform)} <ArrowUpRight size={15} />
          </a>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-charcoal-700">{f.title}</p>
      </div>

      {/* short reels */}
      <div className="min-w-0">
        <p className={cn('mb-3 font-semibold text-navy-900', split && 'min-[900px]:sr-only')}>Short site videos</p>
        <ul className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-1 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
          {videos.reels.map((r, i) => (
            <li key={r.id} className="w-[58%] shrink-0 snap-start sm:w-auto">
              <VideoCard video={r} onOpen={onOpen} sizes="(min-width: 1240px) 170px, (min-width: 640px) 30vw, 58vw" />
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-gold-700">Reel {i + 1}</p>
              <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-charcoal-700">{r.title}</p>
            </li>
          ))}
        </ul>
      </div>

      <VideoStage videos={videos.reels} activeId={open?.id ?? null} placement={placement} onClose={onClose} players={players} />
    </div>
  );
}
