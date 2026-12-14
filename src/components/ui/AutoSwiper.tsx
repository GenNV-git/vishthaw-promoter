'use client';

import Image from '@/components/ui/Img';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface SwipeSlide {
  src: string;
  w: number;
  h: number;
  alt: string;
  /** Where a tap on the slide goes (banners). */
  href?: string;
  /** CSS object-position when the photo is cropped to the frame. */
  pos?: string;
  /** Short line shown on the slide (card variant). */
  caption?: string;
}

/**
 * Auto-swiping slider. Each slide stays for `stayMs`, then the next one
 * slides in from the right over `swipeMs`. It pauses while the mouse is
 * over it, while a keyboard user is on its buttons, while a finger is
 * dragging it, and while it is off screen. People who ask their device for
 * reduced motion get no autoplay. Slides can be dragged or swiped.
 *
 * Timing comes from the gold progress bar: the next slide shows when the
 * bar's CSS animation ends, so the bar and the slides always pause together.
 *
 * - `banner`: shown uncropped at its own shape. On phones it fills the width
 *   edge to edge with only thin story-style progress bars along the top edge
 *   (or, with `barsBelow`, a short row of bars just under the picture); on
 *   computers a slim light control bar sits underneath and glass arrows
 *   appear on hover. Nothing else covers the artwork.
 * - `card`: rounded photo frame with a caption, progress bars underneath.
 *
 * The banner is made for light backgrounds; the card for navy ones, or light
 * ones with `surface="light"`.
 */
export function AutoSwiper({
  slides,
  stayMs,
  swipeMs = 700,
  aspect,
  sizes,
  priority,
  label,
  variant = 'banner',
  badge,
  className,
  frameClassName,
  surface = 'dark',
  barsBelow = false,
  bars = true,
}: {
  slides: SwipeSlide[];
  stayMs: number;
  swipeMs?: number;
  /** Frame width / height. Defaults to the first slide's shape. */
  aspect?: number;
  sizes: string;
  /** Load the first slide straight away (top of the page). */
  priority?: boolean;
  label: string;
  variant?: 'banner' | 'card';
  /** Small label pinned to the frame (card variant). */
  badge?: React.ReactNode;
  className?: string;
  /** Extra classes for the photo frame (e.g. rounded corners on desktop). */
  frameClassName?: string;
  /** Background the card variant sits on (sets the progress-bar track colour). */
  surface?: 'dark' | 'light';
  /** Banner on phones/tablets: progress bars under the picture instead of over its top edge. */
  barsBelow?: boolean;
  /** false: no progress bars or control bar at all (they can read as loading bars); swipe, arrows on hover. */
  bars?: boolean;
}) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [near, setNear] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [warm, setWarm] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean; locked: boolean } | null>(null);
  const suppressClick = useRef(false);
  const lastIndex = useRef(0);
  // Slides whose photo has been put on the page (current, previous, next, and any shown before).
  const seen = useRef(new Set<number>());

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return setNear(true);
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    lastIndex.current = index;
  }, [index]);

  // Fetch the neighbouring slides once the page has settled, not during its first load.
  useEffect(() => {
    if (!near || warm) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setWarm(true), { timeout: 1200 });
    else setTimeout(() => setWarm(true), 600);
  }, [near, warm]);

  const go = useCallback((k: number) => setIndex(((k % n) + n) % n), [n]);
  const next = useCallback(() => setIndex((i) => (i + 1) % n), [n]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + n) % n), [n]);

  const autoplay = !reduced && n > 1;
  const running = autoplay && near && !hovered && !focused && !dragging;

  /* ---- dragging / swiping ---- */
  const onPointerDown = (e: React.PointerEvent) => {
    if (n < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, locked: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null; // a vertical scroll, let the page move
        return;
      }
      d.moved = true;
      setDragging(true);
      try {
        frameRef.current?.setPointerCapture(e.pointerId);
      } catch {}
    }
    setDragX(dx);
  };
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 50);
    const width = frameRef.current?.offsetWidth ?? 1;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > Math.min(90, width * 0.15)) (dx < 0 ? next : prev)();
    setDragX(0);
    setDragging(false);
  };

  const ratio = aspect ?? slides[0].w / slides[0].h;
  const dark = variant === 'banner';

  // Exactly one set of progress bars is visible at any screen size; its
  // animation is what moves the slides on (hidden ones never animate).
  const progress = (k: number, track = 'bg-white/20 group-hover/dot:bg-white/35') => (
    <span className={cn('block h-[3px] overflow-hidden rounded-full transition-colors', track)}>
      {k === index && (
        <span
          key={index}
          className={cn('block h-full rounded-full bg-gold-500', autoplay ? 'slide-progress' : '', running ? '' : 'is-paused')}
          style={{ ['--slide-ms' as string]: `${stayMs + swipeMs}ms` }}
          onAnimationEnd={autoplay ? next : undefined}
        />
      )}
    </span>
  );

  const arrows = (
    <>
      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        className="glass-btn absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 opacity-0 transition-opacity duration-300 focus-visible:opacity-100 group-hover/frame:opacity-100 sm:grid lg:left-6"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        className="glass-btn absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 opacity-0 transition-opacity duration-300 focus-visible:opacity-100 group-hover/frame:opacity-100 sm:grid lg:right-6"
      >
        <ChevronRight size={22} />
      </button>
    </>
  );

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={className}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') next();
        if (e.key === 'ArrowLeft') prev();
      }}
      onFocusCapture={(e) => {
        if ((e.target as HTMLElement).matches?.(':focus-visible')) setFocused(true);
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        ref={frameRef}
        className={cn(
          'group/frame relative w-full touch-pan-y select-none overflow-hidden',
          dark
            ? 'bg-[#e9edf1]'
            : surface === 'light'
              ? 'rounded-[22px] bg-navy-900 shadow-[0_40px_70px_-36px_rgba(16,108,182,0.55)] ring-1 ring-navy-900/10 sm:rounded-[26px]'
              : 'rounded-[22px] bg-navy-900 shadow-[0_40px_80px_-32px_rgba(0,0,0,0.85)] ring-1 ring-white/15 sm:rounded-[26px]',
          frameClassName
        )}
        style={{ aspectRatio: String(ratio) }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        aria-live={running ? 'off' : 'polite'}
      >
        {slides.map((s, k) => {
          let d = k - index;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          let pd = k - lastIndex.current;
          if (pd > n / 2) pd -= n;
          if (pd < -n / 2) pd += n;
          const jump = Math.abs(d - pd) > 1; // wrapping round behind the frame: no animation
          const active = d === 0;
          // current, previous and next; once the page has settled, two ahead as well,
          // so on a slow phone the coming photo is already there when it slides in
          if (Math.abs(d) <= (warm ? 2 : 1)) seen.current.add(k);
          const img = seen.current.has(k) && (
            <Image
              src={s.src}
              alt={s.alt}
              fill
              draggable={false}
              priority={priority && k === 0}
              loading={priority && k === 0 ? undefined : warm && Math.abs(d) <= 2 ? 'eager' : 'lazy'}
              sizes={sizes}
              className="object-cover"
              style={{ objectPosition: s.pos ?? '50% 50%' }}
            />
          );
          return (
            <div
              key={s.src}
              aria-hidden={!active}
              aria-roledescription="slide"
              aria-label={`${k + 1} of ${n}`}
              className="absolute inset-0 will-change-transform"
              style={{
                transform: `translate3d(calc(${d * 100}% + ${dragX}px),0,0)`,
                transition: dragging || jump ? 'none' : `transform ${swipeMs}ms var(--ease-premium)`,
                visibility: Math.abs(d) > 1 ? 'hidden' : undefined,
              }}
            >
              {s.href ? (
                <Link href={s.href} tabIndex={active ? 0 : -1} className="absolute inset-0 block" draggable={false} aria-label={s.alt}>
                  {img}
                </Link>
              ) : (
                img
              )}
              {!dark && (
                <>
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/5 to-transparent" />
                  {s.caption && (
                    <p
                      className={cn(
                        'pointer-events-none absolute bottom-4 left-4 right-4 text-[13px] font-medium leading-snug text-white transition-all duration-500 sm:bottom-6 sm:left-6 sm:text-[15px]',
                        active ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-2 opacity-0'
                      )}
                    >
                      {s.caption}
                    </p>
                  )}
                </>
              )}
            </div>
          );
        })}

        {badge && <div className="pointer-events-none absolute left-4 top-4 z-10 sm:left-5 sm:top-5">{badge}</div>}
        {n > 1 && arrows}
        {bars && dark && n > 1 && !barsBelow && (
          // phones/tablets: thin story-style bars along the top edge, clear of the artwork's text
          <div className="pointer-events-none absolute inset-x-2.5 top-2 z-10 flex gap-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)] lg:hidden" aria-hidden>
            {slides.map((s, k) => (
              <span key={s.src} className="flex-1">
                {progress(k, 'bg-white/50')}
              </span>
            ))}
          </div>
        )}
      </div>

      {bars && dark && n > 1 && barsBelow && (
        // phones/tablets: a short row of bars under the picture, so nothing sits on the artwork
        <div className="mx-auto flex w-[46%] max-w-[220px] items-center gap-1.5 pt-1.5 lg:hidden">
          {slides.map((s, k) => (
            <button
              key={s.src}
              type="button"
              onClick={() => go(k)}
              aria-label={`Show slide ${k + 1}`}
              aria-current={k === index ? 'true' : undefined}
              className="group/dot flex-1 py-2"
            >
              {progress(k, 'bg-navy-900/10')}
            </button>
          ))}
        </div>
      )}

      {/* without bars, one invisible bar still times the slides (it pauses with them) */}
      {!bars && n > 1 && (
        <div aria-hidden className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
          {progress(index)}
        </div>
      )}

      {/* ---- control bar ---- */}
      {bars && n > 1 && (
        <div className={cn('items-center gap-3 sm:gap-5', dark ? 'hidden pt-3 lg:flex' : 'mt-4 flex')}>
          <div className={cn('flex min-w-0 flex-1 items-center gap-1.5', dark && 'max-w-[420px]')}>
            {slides.map((s, k) => (
              <button
                key={s.src}
                type="button"
                onClick={() => go(k)}
                aria-label={`Show slide ${k + 1}`}
                aria-current={k === index ? 'true' : undefined}
                className="group/dot flex-1 py-2.5"
              >
                {progress(k, dark || surface === 'light' ? 'bg-navy-900/10 group-hover/dot:bg-navy-900/25' : undefined)}
              </button>
            ))}
          </div>
          {dark && (
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <button type="button" onClick={prev} aria-label="Previous slide" className="grid h-10 w-10 place-items-center rounded-full text-navy-900 ring-1 ring-navy-900/15 transition-colors hover:bg-navy-900 hover:text-white">
                <ChevronLeft size={18} />
              </button>
              <button type="button" onClick={next} aria-label="Next slide" className="grid h-10 w-10 place-items-center rounded-full bg-navy-900 text-white transition-colors hover:bg-gold-500 hover:text-navy-950">
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
