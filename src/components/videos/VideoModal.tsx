'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { platformName, type VideoItem } from '@/lib/videos';
import { cn } from '@/lib/utils/cn';
import { canPreload, soon } from './preload';

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

/** Loads Instagram's official embed script once (only for reels that have no video file of their own yet). */
let igScript: Promise<void> | null = null;
function loadInstagram(): Promise<void> {
  if (window.instgrm) return Promise.resolve();
  if (!igScript) {
    igScript = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://www.instagram.com/embed.js';
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        igScript = null;
        reject(new Error('embed.js blocked'));
      };
      document.body.appendChild(s);
    });
  }
  return igScript;
}

/**
 * REEL STAGE - the player window for the short reels.
 *
 * A reel with its own video file (videoSrc) plays from this site: the video is
 * on the page from the start and begins loading straight after the page opens,
 * and the tap that opens the window also starts it (VideoShowcase calls play()
 * inside the tap), so it plays at once with sound on any phone - no second
 * tap. A reel without a file falls back to Instagram's own embed.
 *
 * The window fits the screen at 9:16, closes with the button, Escape or a tap
 * outside, keeps Tab inside, and stops the reel on close.
 */
export function VideoStage({
  videos,
  activeId,
  placement,
  onClose,
  players,
}: {
  videos: VideoItem[];
  activeId: string | null;
  placement: string;
  onClose: () => void;
  /** Filled with each reel's <video>, so the tap can start it directly. */
  players: React.MutableRefObject<Map<string, HTMLVideoElement>>;
}) {
  const [mounted, setMounted] = useState(false);
  const [warm, setWarm] = useState(false);
  const [ig, setIg] = useState<Record<string, 'loading' | 'ready' | 'failed'>>({});
  const panels = useRef<Record<string, HTMLDivElement | null>>({});
  const lastActive = useRef<string | null>(null);
  const active = videos.find((v) => v.id === activeId) ?? null;
  const embeds = videos.filter((v) => !v.videoSrc);

  useEffect(() => {
    setMounted(true);
    if (!canPreload()) return;
    return soon(() => setWarm(true));
  }, []);

  // Instagram embeds (reels without a file): load after the page opens, or when tapped
  const igWanted = embeds.length > 0 && (warm || embeds.some((v) => v.id === activeId));
  useEffect(() => {
    if (!igWanted) return;
    let alive = true;
    const pending = embeds.filter((v) => !ig[v.id]);
    if (!pending.length) return;
    setIg((s) => ({ ...s, ...Object.fromEntries(pending.map((v) => [v.id, 'loading' as const])) }));
    const fail = () =>
      alive && setIg((s) => ({ ...s, ...Object.fromEntries(pending.filter((v) => s[v.id] !== 'ready').map((v) => [v.id, 'failed' as const])) }));
    const watch = window.setInterval(() => {
      const done = pending.filter((v) => panels.current[v.id]?.querySelector('iframe'));
      if (done.length) setIg((s) => ({ ...s, ...Object.fromEntries(done.map((v) => [v.id, 'ready' as const])) }));
      if (done.length === pending.length) window.clearInterval(watch);
    }, 300);
    const giveUp = window.setTimeout(() => {
      window.clearInterval(watch);
      fail();
    }, 12000);
    loadInstagram()
      .then(() => alive && window.instgrm?.Embeds.process())
      .catch(() => {
        window.clearInterval(watch);
        fail();
      });
    return () => {
      alive = false;
      window.clearInterval(watch);
      window.clearTimeout(giveUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [igWanted]);

  // open / close
  useEffect(() => {
    const prev = lastActive.current;
    lastActive.current = activeId;
    if (prev && prev !== activeId) {
      const el = players.current.get(prev);
      if (el) {
        el.pause();
        el.currentTime = 0;
      } else {
        const f = panels.current[prev]?.querySelector('iframe');
        if (f) f.src = f.src; // an Instagram embed: reload = stop
      }
    }
    if (!active) return;
    if (!active.videoSrc && ig[active.id] === 'failed') {
      trackEvent('video_fallback', { video_id: active.id, platform: active.platform, reason: 'embed_unavailable', placement });
    }
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    window.setTimeout(() => panels.current[active.id]?.querySelector<HTMLElement>('[data-close]')?.focus({ preventScroll: true }), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      const panel = panels.current[active.id];
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), video, iframe')).filter(
        (el) => el.getClientRects().length > 0,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  if (!mounted) return null;
  const open = !!active;

  return createPortal(
    <div
      className={cn('fixed inset-0 z-[200] grid place-items-center p-3 sm:p-6', open ? '' : 'pointer-events-none invisible')}
      aria-hidden={!open}
      inert={!open}
    >
      <div
        aria-hidden
        onClick={onClose}
        className={cn('absolute inset-0 bg-navy-950/85 backdrop-blur-sm transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}
      />
      {videos.map((v) => {
        const isActive = v.id === activeId;
        const titleId = `video-title-${v.id}`;
        const showEmbed = !v.videoSrc && (warm || isActive || !!ig[v.id]);
        return (
          <div
            key={v.id}
            ref={(el) => {
              panels.current[v.id] = el;
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-hidden={!isActive}
            className={cn(
              'relative col-start-1 row-start-1 flex max-h-full w-full flex-col items-center transition-[opacity,transform] duration-300',
              isActive ? 'opacity-100' : 'pointer-events-none invisible opacity-0 motion-safe:translate-y-3',
            )}
            style={{ maxWidth: v.videoSrc ? 'min(420px, calc((100vh - 8.5rem) * 9 / 16))' : '420px' }}
          >
            <div className="mb-2 flex w-full items-center justify-between gap-3">
              <p id={titleId} className="line-clamp-1 text-sm font-medium text-white/90">
                {v.title}
              </p>
              <button
                data-close
                type="button"
                onClick={onClose}
                aria-label="Close video"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-navy-900 transition-colors hover:bg-brand-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <X size={20} />
              </button>
            </div>

            {v.videoSrc ? (
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-black shadow-2xl">
                <video
                  ref={(el) => {
                    if (el) players.current.set(v.id, el);
                    else players.current.delete(v.id);
                  }}
                  src={v.videoSrc}
                  poster={v.poster}
                  playsInline
                  controls
                  preload={warm ? 'auto' : 'none'}
                  aria-label={v.title}
                  className="absolute inset-0 h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="w-full overflow-y-auto rounded-xl bg-white" style={{ maxHeight: 'calc(100vh - 9rem)' }}>
                {ig[v.id] !== 'failed' ? (
                  showEmbed && (
                    <div className={cn('relative', ig[v.id] !== 'ready' && 'min-h-[60vh]')}>
                      {ig[v.id] !== 'ready' && (
                        <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm text-charcoal-500">Loading the reel from Instagram…</p>
                      )}
                      <blockquote
                        className="instagram-media"
                        data-instgrm-permalink={`${v.sourceUrl}?utm_source=ig_embed`}
                        data-instgrm-version="14"
                        style={{ margin: 0, width: '100%', minWidth: 0, maxWidth: '100%', border: 0, background: '#fff' }}
                      >
                        <a href={v.sourceUrl} target="_blank" rel="noopener noreferrer">
                          {v.title}
                        </a>
                      </blockquote>
                    </div>
                  )
                ) : (
                  <div className="p-8 text-center">
                    <p className="font-display text-xl text-navy-900">This reel opens on Instagram</p>
                    <p className="mt-2 text-sm text-charcoal-700">
                      Instagram did not let it play here. Watch it on Vishthaw Green Paradise&apos;s Instagram page.
                    </p>
                  </div>
                )}
              </div>
            )}

            <a
              href={v.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('video_fallback', { video_id: v.id, platform: v.platform, reason: 'link', placement })}
              className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold text-white/90 underline-offset-4 hover:text-white hover:underline"
            >
              Watch on {platformName(v.platform)} <ArrowUpRight size={16} />
            </a>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
