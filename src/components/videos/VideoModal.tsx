'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { platformName, type VideoItem } from '@/lib/videos';
import { cn } from '@/lib/utils/cn';

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

/** Loads Instagram's official embed script once. */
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

/** Background loading is skipped when the visitor has asked to save data or is on a very slow connection. */
function canPreload(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !(c?.saveData || (c?.effectiveType && /(^|-)2g$/.test(c.effectiveType)));
}

/** Runs once the page has finished loading and the browser is idle, so the videos never slow the page down. */
function whenSettled(cb: () => void): () => void {
  let cancelled = false;
  let idle = 0;
  const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (n: number) => void };
  const go = () => {
    if (cancelled) return;
    if (w.requestIdleCallback) idle = w.requestIdleCallback(() => !cancelled && cb(), { timeout: 2500 });
    else idle = window.setTimeout(() => !cancelled && cb(), 800);
  };
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener('load', go);
    if (w.cancelIdleCallback) w.cancelIdleCallback(idle);
    else window.clearTimeout(idle);
  };
}

const ytCommand = (frame: HTMLIFrameElement | null, func: string, args: unknown[] = []) =>
  frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');

/**
 * VIDEO STAGE - the player window for a set of videos.
 *
 * Once the page has finished loading, every player is loaded quietly in the
 * background (hidden), so a tap shows it at once: the film starts straight
 * away and the reels are already on screen. (Skipped for data-saver and very
 * slow connections: then a player loads when it is opened.)
 *
 * Open: the video's own shape, fitted to the screen, with a close button,
 * Escape and click-outside to close; Tab stays inside and focus returns to the
 * card that opened it. Close: the film pauses and goes back to its start
 * point; a reel is reloaded, which stops it.
 */
export function VideoStage({ videos, activeId, placement, onClose }: { videos: VideoItem[]; activeId: string | null; placement: string; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [warm, setWarm] = useState(false);
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const [ig, setIg] = useState<Record<string, 'loading' | 'ready' | 'failed'>>({});
  const panels = useRef<Record<string, HTMLDivElement | null>>({});
  const ytFrame = useRef<HTMLIFrameElement | null>(null);
  const ytPlaying = useRef(false);
  const lastActive = useRef<string | null>(null);
  const active = videos.find((v) => v.id === activeId) ?? null;

  // background loading once the page has settled
  useEffect(() => {
    setMounted(true);
    if (!canPreload()) return;
    return whenSettled(() => setWarm(true));
  }, []);

  // a player opened before the background loading started is put on the page now
  useEffect(() => {
    if (activeId && !opened.has(activeId)) setOpened((s) => new Set(s).add(activeId));
  }, [activeId, opened]);

  const shown = (v: VideoItem) => warm || opened.has(v.id);

  // the film's player address is fixed when it is first created (autoplay only when a tap created it),
  // so the background loading starting later never reloads a film that is playing
  const film = videos.find((v) => v.platform === 'youtube' && v.embedUrl);
  const [filmSrc, setFilmSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!film?.embedUrl || filmSrc || !(warm || opened.has(film.id))) return;
    const auto = !warm && activeId === film.id ? '&autoplay=1' : '';
    setFilmSrc(
      `${film.embedUrl}${film.embedUrl.includes('?') ? '&' : '?'}enablejsapi=1&rel=0&playsinline=1${auto}&origin=${encodeURIComponent(window.location.origin)}`,
    );
  }, [film, filmSrc, warm, opened, activeId]);
  const anyInstagramShown = videos.some((v) => v.platform === 'instagram' && shown(v));

  // Instagram's official embed for the reels on the page
  useEffect(() => {
    if (!anyInstagramShown) return;
    let alive = true;
    const pending = videos.filter((v) => v.platform === 'instagram' && shown(v) && !ig[v.id]);
    if (!pending.length) return;
    setIg((s) => ({ ...s, ...Object.fromEntries(pending.map((v) => [v.id, 'loading' as const])) }));
    const markFailed = () =>
      alive && setIg((s) => ({ ...s, ...Object.fromEntries(pending.filter((v) => s[v.id] !== 'ready').map((v) => [v.id, 'failed' as const])) }));
    const watch = window.setInterval(() => {
      const ready = pending.filter((v) => panels.current[v.id]?.querySelector('iframe'));
      if (ready.length) setIg((s) => ({ ...s, ...Object.fromEntries(ready.map((v) => [v.id, 'ready' as const])) }));
      if (ready.length === pending.length) window.clearInterval(watch);
    }, 300);
    const giveUp = window.setTimeout(() => {
      window.clearInterval(watch);
      markFailed();
    }, 12000);
    loadInstagram()
      .then(() => alive && window.instgrm?.Embeds.process())
      .catch(() => {
        window.clearInterval(watch);
        markFailed();
      });
    return () => {
      alive = false;
      window.clearInterval(watch);
      window.clearTimeout(giveUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anyInstagramShown, warm, opened]);

  // YouTube: listen for the player's state, so "play" can be repeated until it starts
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (typeof e.origin !== 'string' || !/^https:\/\/(www\.)?youtube(-nocookie)?\.com$/.test(e.origin)) return;
      try {
        const d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (d?.info && typeof d.info.playerState === 'number') ytPlaying.current = d.info.playerState === 1;
      } catch {
        /* not a player message */
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  const ytListen = useCallback(() => {
    ytFrame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'vs-film', channel: 'widget' }), '*');
  }, []);

  // open / close
  useEffect(() => {
    const prev = lastActive.current;
    lastActive.current = activeId;
    // closing: stop what was playing
    if (prev && prev !== activeId) {
      const pv = videos.find((v) => v.id === prev);
      if (pv?.platform === 'youtube') {
        ytCommand(ytFrame.current, 'pauseVideo');
        ytCommand(ytFrame.current, 'seekTo', [pv.startSeconds ?? 0, true]);
      } else if (pv?.platform === 'instagram') {
        const f = panels.current[prev]?.querySelector('iframe');
        if (f) f.src = f.src; // reload = stop, and it is ready again for next time
      }
    }
    if (!active) return;
    // opening
    if (active.platform === 'instagram' && ig[active.id] === 'failed') {
      trackEvent('video_fallback', { video_id: active.id, platform: active.platform, reason: 'embed_unavailable', placement });
    }
    let tries = 0;
    let timer = 0;
    if (active.platform === 'youtube') {
      ytPlaying.current = false;
      const kick = () => {
        if (ytPlaying.current || tries++ > 16) return;
        ytListen();
        ytCommand(ytFrame.current, 'playVideo');
        timer = window.setTimeout(kick, 400);
      };
      kick();
    }
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    window.setTimeout(() => panels.current[active.id]?.querySelector<HTMLElement>('[data-close]')?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      const panel = panels.current[active.id];
      if (e.key !== 'Tab' || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe')).filter((el) => el.getClientRects().length > 0);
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
      window.clearTimeout(timer);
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
        className={cn('absolute inset-0 bg-navy-950/80 backdrop-blur-sm transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}
      />
      {videos.filter(shown).map((v) => {
        const isActive = v.id === activeId;
        const wide = v.aspectRatio === '16:9';
        const titleId = `video-title-${v.id}`;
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
              isActive ? 'opacity-100 motion-safe:translate-y-0' : 'pointer-events-none invisible opacity-0 motion-safe:translate-y-3',
            )}
            style={{ maxWidth: wide ? 'min(1100px, calc((100vh - 9rem) * 16 / 9))' : '420px' }}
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

            {v.platform === 'youtube' && v.embedUrl && (
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black shadow-2xl">
                {filmSrc && (
                  <iframe
                    ref={ytFrame}
                    src={filmSrc}
                    title={`${v.title} (YouTube video player)`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    onLoad={ytListen}
                    className="absolute inset-0 h-full w-full"
                  />
                )}
              </div>
            )}

            {v.platform === 'instagram' && (
              <div className="w-full overflow-y-auto rounded-xl bg-white" style={{ maxHeight: 'calc(100vh - 9rem)' }}>
                {ig[v.id] !== 'failed' ? (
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
