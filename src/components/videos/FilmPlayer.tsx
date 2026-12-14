'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from '@/components/ui/Img';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils/cn';
import type { VideoItem } from '@/lib/videos';
import { canPreload, soon } from './preload';

const YT_ORIGIN = /^https:\/\/(www\.)?youtube(-nocookie)?\.com$/;

/**
 * FILM PLAYER - the YouTube film, played right in its card.
 *
 * The real YouTube player is loaded into the card straight after the page
 * opens, behind the cover picture; once it is ready the cover fades away. A
 * tap then lands on the player itself, which is the one thing every phone
 * (iPhone included) accepts as "play with sound" - so one tap plays at once,
 * from 1:13. If the cover is tapped before the player is ready, the film
 * starts as soon as it is.
 */
export function FilmPlayer({ video, sizes, placement }: { video: VideoItem; sizes: string; placement: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [coverGone, setCoverGone] = useState(false);
  const [coverRemoved, setCoverRemoved] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const wantPlay = useRef(false);
  const playing = useRef(false);
  const counted = useRef(false);

  const build = useCallback(
    (autoplay: boolean) =>
      `${video.embedUrl}${video.embedUrl?.includes('?') ? '&' : '?'}enablejsapi=1&rel=0&playsinline=1${autoplay ? '&autoplay=1' : ''}&origin=${encodeURIComponent(window.location.origin)}`,
    [video.embedUrl],
  );

  // load the player straight after the page opens
  useEffect(() => {
    if (!video.embedUrl || !canPreload()) return;
    return soon(() => setSrc((s) => s ?? build(false)));
  }, [video.embedUrl, build]);

  const post = (msg: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(msg), '*');
  const listen = () => post({ event: 'listening', id: video.id, channel: 'widget' });

  // the player's own messages: ready, playing
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (typeof e.origin !== 'string' || !YT_ORIGIN.test(e.origin) || e.source !== frame.current?.contentWindow) return;
      let d: { event?: string; info?: { playerState?: number } } | null = null;
      try {
        d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      if (!d) return;
      if (d.event === 'onReady' || d.event === 'initialDelivery' || d.event === 'infoDelivery') setReady(true);
      const st = d.info?.playerState;
      if (typeof st === 'number') {
        playing.current = st === 1;
        if ((st === 1 || st === 3) && !counted.current) {
          counted.current = true;
          trackEvent('video_open', { video_id: video.id, platform: video.platform, placement });
        }
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [video.id, video.platform, placement]);

  // ready: show the player; if the cover was tapped first, start it now
  useEffect(() => {
    if (!ready) return;
    setCoverGone(true);
    if (!wantPlay.current) return;
    let tries = 0;
    let t = 0;
    const kick = () => {
      if (playing.current || tries++ > 15) return;
      post({ event: 'command', func: 'playVideo', args: [] });
      t = window.setTimeout(kick, 350);
    };
    kick();
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // take the faded cover out of the page (and out of the Tab order)
  useEffect(() => {
    if (!coverGone) return;
    const t = window.setTimeout(() => setCoverRemoved(true), 600);
    return () => window.clearTimeout(t);
  }, [coverGone]);

  const onCoverTap = () => {
    wantPlay.current = true;
    if (!src) setSrc(build(true)); // not loaded yet (data saver): load it now, playing
    setCoverGone(true);
  };

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-navy-950 ring-1 ring-navy-900/10">
      {src && (
        <iframe
          ref={frame}
          src={src}
          title={`${video.title} (YouTube video player)`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={listen}
          className="absolute inset-0 h-full w-full"
        />
      )}
      {!coverRemoved && (
        <button
          type="button"
          onClick={onCoverTap}
          aria-label={`Play video: ${video.title} (YouTube)`}
          tabIndex={coverGone ? -1 : 0}
          className={cn(
            'group absolute inset-0 block transition-opacity duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
            coverGone ? 'pointer-events-none opacity-0' : 'opacity-100',
          )}
        >
          <Image src={video.poster} alt={video.posterAlt} fill sizes={sizes} className="object-cover" />
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 grid w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-600 shadow-[0_10px_24px_-8px_rgba(13,40,68,0.55)] transition-transform duration-300 [aspect-ratio:1] motion-safe:group-hover:scale-105 sm:w-16"
          >
            <svg viewBox="0 0 24 24" className="ml-[8%] h-[42%] w-[42%]" fill="currentColor">
              <path d="M7 4.5v15a1 1 0 0 0 1.53.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
