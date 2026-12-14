'use client';

import { Children, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * CARD CAROUSEL - a row of cards that moves on by one card at a time:
 * each card holds for `stayMs` (1 s by default), then the row slides one
 * card to the left. The row loops without a jump (the cards are drawn twice).
 *
 * It holds still while the pointer is over it, while a keyboard user is in
 * it, while a finger is dragging it, while it is off screen or the tab is
 * hidden, and for people who ask their device for reduced motion. Cards can
 * be dragged or swiped, and the dots and arrows below move it by hand.
 */
export function CardCarousel({
  children,
  label,
  stayMs = 1000,
  swipeMs = 650,
  itemClassName,
  className,
}: {
  children: React.ReactNode;
  label: string;
  stayMs?: number;
  swipeMs?: number;
  /** Width of one card, per breakpoint (e.g. 'w-[74%] lg:w-[calc((100%-3rem)/4)]'). */
  itemClassName: string;
  className?: string;
}) {
  const items = Children.toArray(children);
  const n = items.length;
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dragX, setDragX] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; axis: 'x' | 'y' | null } | null>(null);

  // one step = one card + the gap; measured, so it follows every breakpoint
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const a = track.children[0] as HTMLElement | undefined;
      const b = track.children[1] as HTMLElement | undefined;
      if (a && b) setStep(b.offsetLeft - a.offsetLeft);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    // Cards waiting off to the side sit outside the visible strip, so the
    // browser's lazy loading would only fetch each photo as it slides in
    // (an empty card on a slow phone). Once the carousel is close, fetch them all.
    const soon = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = 'eager'));
        soon.disconnect();
      },
      { rootMargin: '600px 0px' }
    );
    soon.observe(el);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = () => setReduced(mq.matches);
    const onVis = () => setDocHidden(document.hidden);
    onMq();
    onVis();
    mq.addEventListener('change', onMq);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      soon.disconnect();
      mq.removeEventListener('change', onMq);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // after a jump without animation, switch the slide animation back on
  useEffect(() => {
    if (animate) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [animate]);

  const running = n > 1 && step > 0 && onScreen && !hovered && !focused && dragX === null && !docHidden && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      setAnimate(true);
      setIndex((v) => Math.min(v + 1, 2 * n - 1));
    }, stayMs + swipeMs);
    return () => window.clearTimeout(t);
  }, [running, index, n, stayMs, swipeMs]);

  const next = () => {
    setAnimate(true);
    setIndex((v) => Math.min(v + 1, 2 * n - 1));
  };
  const prev = () => {
    if (index === 0) {
      // hop to the identical copy, then slide back one card
      setAnimate(false);
      setIndex(n);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true);
          setIndex(n - 1);
        }),
      );
    } else {
      setAnimate(true);
      setIndex((v) => v - 1);
    }
  };
  const goTo = (k: number) => {
    setAnimate(true);
    setIndex(k);
  };

  // once the row has slid onto the copy, hop back to the original silently
  const onTransitionEnd = (e: React.TransitionEvent) => {
    if (e.target !== trackRef.current || e.propertyName !== 'transform') return;
    if (index >= n) {
      setAnimate(false);
      setIndex(index - n);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointer.current = { id: e.pointerId, x: e.clientX, y: e.clientY, axis: null };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.axis) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        p.axis = 'x';
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        if (index === 0) {
          setAnimate(false);
          setIndex(n); // so there are cards on both sides while dragging
        }
      } else if (Math.abs(dy) > 8) {
        pointer.current = null; // a page scroll, not a swipe
        return;
      }
    }
    if (p.axis === 'x') setDragX(dx);
  };
  const endDrag = () => {
    const dx = dragX;
    pointer.current = null;
    setDragX(null);
    if (dx === null) return;
    const threshold = Math.min(60, step * 0.18);
    if (dx < -threshold) next();
    else if (dx > threshold) {
      setAnimate(true);
      setIndex((v) => Math.max(v - 1, 0));
    } else setAnimate(true);
  };

  const current = ((index % n) + n) % n;
  const offset = -index * step + (dragX ?? 0);

  return (
    <div
      ref={wrapRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn('relative', className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        className="-mx-6 -mb-[76px] -mt-10 touch-pan-y select-none overflow-hidden px-6 pb-[76px] pt-10 sm:-mx-8 sm:px-8 sm:[mask-image:linear-gradient(to_right,transparent,#000_32px,#000_calc(100%-32px),transparent)]"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
      >
        <ul
          ref={trackRef}
          className="flex gap-4"
          style={{
            transform: `translate3d(${offset}px,0,0)`,
            transition: animate && dragX === null ? `transform ${swipeMs}ms cubic-bezier(0.22,0.61,0.36,1)` : 'none',
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {items.map((item, k) => (
            <li key={`a${k}`} className={cn('shrink-0', itemClassName)} aria-roledescription="slide" aria-label={`${k + 1} of ${n}`}>
              {item}
            </li>
          ))}
          {items.map((item, k) => (
            <li key={`b${k}`} className={cn('shrink-0', itemClassName)} aria-hidden inert>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {n > 1 && (
        <div className="relative mt-4 flex items-center justify-center gap-4 sm:mt-6">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous card"
            className="hidden h-10 w-10 place-items-center rounded-full bg-white text-navy-900 shadow-sm ring-1 ring-navy-900/10 transition-colors hover:bg-brand-600 hover:text-white sm:grid"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-1.5">
            {items.map((_, k) => (
              <button
                key={k}
                type="button"
                onClick={() => goTo(k)}
                aria-label={`Show card ${k + 1}`}
                aria-current={k === current ? 'true' : undefined}
                className="grid h-6 place-items-center"
              >
                <span
                  className={cn(
                    'block h-1.5 rounded-full transition-all duration-500',
                    k === current ? 'w-6 bg-gold-500' : 'w-1.5 bg-navy-900/20 hover:bg-navy-900/40',
                  )}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            aria-label="Next card"
            className="hidden h-10 w-10 place-items-center rounded-full bg-brand-600 text-white shadow-sm transition-colors hover:bg-brand-700 sm:grid"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
