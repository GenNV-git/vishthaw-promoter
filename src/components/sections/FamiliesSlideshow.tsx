'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

export interface Slide {
  src: string;
  w: number;
  h: number;
  alt: string;
  /** CSS object-position, to keep everyone in frame when the photo is cropped to 16:9. */
  pos?: string;
  caption: string;
}

/** Time each photo stays up before the next one slides in. */
const SLIDE_MS = 4500;

/**
 * Auto-playing photo slideshow: the current photo sits in the middle at full
 * size, its neighbours peek in smaller at either side, and everything glides
 * one place along every few seconds with a slow zoom on the photo in front.
 *
 * Timing comes from the progress bar under the photos: the next photo shows
 * when its CSS animation ends, so pausing (hover, keyboard focus, the pause
 * button, or the section leaving the screen) stops the bar and the slideshow
 * together. People who ask their device for reduced motion get no autoplay.
 */
export function FamiliesSlideshow({ slides }: { slides: Slide[] }) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [near, setNear] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Start fetching the next photos only once the slideshow is close to the screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return setNear(true);
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '400px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = useCallback((k: number) => setIndex(((k % n) + n) % n), [n]);
  const next = useCallback(() => setIndex((i) => (i + 1) % n), [n]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + n) % n), [n]);

  const autoplay = !reduced && !stopped;
  const running = autoplay && !hovered && !focused && near;

  const onPointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
    swiped.current = false;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) {
      swiped.current = true;
      (dx < 0 ? next : prev)();
    }
  };

  const pad = (v: number) => String(v).padStart(2, '0');
  const width = 'w-[86%] sm:w-[78%] lg:w-[68%] max-w-[940px]';

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Registration-day photos of Vishthaw buyers"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
      }}
      onFocusCapture={(e) => {
        // Keyboard users get a still slideshow; a mouse click on an arrow keeps it playing.
        if ((e.target as HTMLElement).matches?.(':focus-visible')) setFocused(true);
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      {/* ------------------------------ stage ------------------------------ */}
      <div
        className={`relative mx-auto ${width} touch-pan-y select-none`}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (startX.current = null)}
      >
        <div className="relative aspect-video" aria-live={running ? 'off' : 'polite'}>
          {slides.map((s, k) => {
            let d = k - index;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const ad = Math.abs(d);
            const active = d === 0;
            return (
              <figure
                key={s.src}
                aria-hidden={!active}
                aria-roledescription="slide"
                aria-label={`${k + 1} of ${n}`}
                onClick={ad === 1 ? () => !swiped.current && go(k) : undefined}
                className={`absolute inset-0 overflow-hidden rounded-[18px] bg-navy-900 transition-[transform,opacity,box-shadow] duration-[900ms] [transition-timing-function:var(--ease-premium)] will-change-transform sm:rounded-[26px] ${
                  active
                    ? 'shadow-[0_40px_80px_-36px_rgba(13,40,68,0.75)]'
                    : 'shadow-[0_20px_40px_-30px_rgba(13,40,68,0.6)]'
                } ${ad === 1 ? 'cursor-pointer' : ''}`}
                style={{
                  transform: `translate3d(${d * 96}%,0,0) scale(${active ? 1 : 0.84})`,
                  opacity: active ? 1 : ad === 1 ? 0.55 : 0,
                  zIndex: 10 - ad,
                  pointerEvents: ad > 1 ? 'none' : undefined,
                }}
              >
                <Image
                  src={s.src}
                  alt={s.alt}
                  fill
                  draggable={false}
                  loading={near && ad <= 2 ? 'eager' : 'lazy'}
                  sizes="(min-width: 1400px) 940px, (min-width: 1024px) 68vw, (min-width: 640px) 78vw, 86vw"
                  className={`object-cover ${active && !reduced ? 'slide-zoom' : ''} ${running ? '' : 'is-paused'}`}
                  style={{ objectPosition: s.pos ?? '50% 50%' }}
                />
                <div
                  aria-hidden
                  className={`absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/10 to-transparent transition-opacity duration-700 ${active ? 'opacity-100' : 'opacity-0'}`}
                />
                <figcaption
                  className={`absolute bottom-3 left-4 right-4 transition-all duration-700 sm:bottom-6 sm:left-7 ${
                    active ? 'translate-y-0 opacity-100 delay-300' : 'translate-y-3 opacity-0'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300 sm:text-[11px]">
                    <span className="h-px w-6 bg-gold-400" aria-hidden />
                    Registration day
                  </span>
                  <span className="mt-1.5 hidden text-base font-medium text-white sm:block md:text-lg">{s.caption}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* ----------------------------- controls ----------------------------- */}
      <div className={`mx-auto mt-6 flex items-center gap-3 sm:mt-8 sm:gap-5 ${width}`}>
        <p className="shrink-0 font-display text-lg tabular-nums text-navy-900 sm:text-xl" aria-live="polite">
          {pad(index + 1)}
          <span className="text-navy-900/30"> / {pad(n)}</span>
        </p>

        <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-1.5">
          {slides.map((s, k) => (
            <button
              key={s.src}
              type="button"
              onClick={() => go(k)}
              aria-label={`Show photo ${k + 1}`}
              aria-current={k === index ? 'true' : undefined}
              className="group/dot flex-1 py-3"
            >
              <span className="block h-[3px] overflow-hidden rounded-full bg-navy-900/10 transition-colors group-hover/dot:bg-navy-900/25">
                {k === index && (
                  <span
                    key={index}
                    className={`block h-full rounded-full bg-gold-500 ${autoplay ? 'slide-progress' : ''} ${running ? '' : 'is-paused'}`}
                    style={{ ['--slide-ms' as string]: `${SLIDE_MS}ms` }}
                    onAnimationEnd={autoplay ? next : undefined}
                  />
                )}
              </span>
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {!reduced && (
            <button
              type="button"
              onClick={() => setStopped((v) => !v)}
              aria-label={stopped ? 'Play slideshow' : 'Pause slideshow'}
              className="hidden h-10 w-10 place-items-center rounded-full text-navy-900/60 transition-colors hover:text-navy-900 sm:grid"
            >
              {stopped ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button
            type="button"
            onClick={prev}
            aria-label="Previous photo"
            className="grid h-10 w-10 place-items-center rounded-full border border-navy-900/15 text-navy-900 transition-colors hover:border-navy-900 hover:bg-navy-900 hover:text-white sm:h-11 sm:w-11"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next photo"
            className="grid h-10 w-10 place-items-center rounded-full bg-navy-900 text-white transition-colors hover:bg-brand-600 sm:h-11 sm:w-11"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
