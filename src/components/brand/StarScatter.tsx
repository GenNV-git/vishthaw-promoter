'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * STAR SCATTER - the curved three-point star from the Vishthaw visiting card
 * (the shape left between three touching circles), sprinkled as a faint
 * watermark in a random-looking order across a section.
 *
 * Stars are only kept where nothing else is: after the page has laid out, any
 * star that would sit under text, an icon, a photo, a button, a field or a
 * card is left out, so the symbol never competes with what you are reading.
 * The check runs again whenever the section changes size.
 *
 * Put it inside a `relative` section, like any background layer:
 *   <StarScatter tone="light" className="absolute inset-0 -z-10" />
 */
const STAR =
  'M100 6.7L90.7 11.5L80.9 15.2L70.8 17.9L60.5 19.5L50 20.1L39.5 19.5L29.2 17.9L19.1 15.2L9.3 11.5L0 6.7L8.8 12.4L16.9 19L24.3 26.4L30.9 34.5L36.6 43.3L41.4 52.6L45.1 62.4L47.8 72.5L49.5 82.8L50 93.3L50.5 82.8L52.2 72.5L54.9 62.4L58.6 52.6L63.4 43.3L69.1 34.5L75.7 26.4L83.1 19L91.2 12.4Z';

type Star = { x: number; y: number; s: number; r: number; o: number };

/** Small fast seeded random numbers, so a section always gets the same sprinkle. */
function rng(seed: number) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Box = { l: number; t: number; r: number; b: number };
const hits = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

/** Everything in `root` a star must keep clear of, in page coordinates. */
function obstacles(root: HTMLElement, self: HTMLElement, pad: number): Box[] {
  const out: Box[] = [];
  const push = (r: DOMRect) => {
    if (r.width > 0 && r.height > 0) out.push({ l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad });
  };
  // the words themselves (line by line, so empty space beside short lines stays usable)
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue && n.nodeValue.trim() && !self.contains(n) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    range.selectNodeContents(n);
    for (const r of Array.from(range.getClientRects())) push(r);
  }
  // pictures, icons, controls, and anything with its own background (cards, chips, panels)
  const rootRect = root.getBoundingClientRect();
  const rootArea = rootRect.width * rootRect.height;
  root.querySelectorAll<HTMLElement>('*').forEach((el) => {
    if (el === self || self.contains(el)) return;
    const tag = el.tagName;
    if (/^(IMG|SVG|VIDEO|CANVAS|IFRAME|BUTTON|INPUT|TEXTAREA|SELECT|PICTURE)$/i.test(tag)) {
      push(el.getBoundingClientRect());
      return;
    }
    if (el.getAttribute('aria-hidden') === 'true' && el.classList.contains('absolute')) return; // other decorations
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return;
    const bg = cs.backgroundColor;
    const solid = (bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) || cs.backgroundImage !== 'none' || cs.borderStyle !== 'none' && parseFloat(cs.borderWidth) > 0;
    if (!solid) return;
    const r = el.getBoundingClientRect();
    if (r.width * r.height < rootArea * 0.6) push(r); // a card or chip, not the section itself
  });
  return out;
}

export function StarScatter({
  tone = 'light',
  seed = 7,
  spacing = 120,
  minSize = 12,
  maxSize = 24,
  className,
}: {
  /** light: white stars for blue/navy grounds. dark: navy stars for light grounds. */
  tone?: 'light' | 'dark';
  seed?: number;
  /** Rough distance between stars, in px. */
  spacing?: number;
  minSize?: number;
  maxSize?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '');
  const [stars, setStars] = useState<Star[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = ref.current;
    const root = el?.parentElement;
    if (!el || !root) return;
    let timer = 0;

    const layout = () => {
      const box = el.getBoundingClientRect();
      if (box.width < 40 || box.height < 40) return;
      const rand = rng(seed);
      const avoid = obstacles(root, el, 8);
      const kept: Star[] = [];
      // a loose grid with each star thrown to a random spot in its cell: random-looking, evenly spread
      for (let gy = 0; gy * spacing < box.height; gy++) {
        for (let gx = 0; gx * spacing < box.width; gx++) {
          const skip = rand() < 0.18;
          const s = minSize + rand() * (maxSize - minSize);
          const x = gx * spacing + rand() * (spacing - s);
          const y = gy * spacing + rand() * (spacing - s);
          const r = Math.floor(rand() * 360);
          const o = 0.55 + rand() * 0.45;
          if (skip || x + s > box.width || y + s > box.height) continue;
          const page: Box = { l: box.left + x, t: box.top + y, r: box.left + x + s, b: box.top + y + s };
          if (avoid.some((a) => hits(page, a))) continue;
          kept.push({ x, y, s, r, o });
        }
      }
      setSize({ w: box.width, h: box.height });
      setStars(kept);
    };

    const soon = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(layout, 120);
    };
    layout();
    const ro = new ResizeObserver(soon);
    ro.observe(root);
    document.fonts?.ready.then(soon).catch(() => {});
    window.addEventListener('load', soon);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener('load', soon);
    };
  }, [seed, spacing, minSize, maxSize]);

  const fill = tone === 'light' ? '#ffffff' : '#0d2844';
  const base = tone === 'light' ? 0.13 : 0.07;

  return (
    <div ref={ref} aria-hidden className={cn('pointer-events-none overflow-hidden', className)}>
      {size.w > 0 && (
        <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} className="absolute left-0 top-0" fill={fill}>
          <defs>
            <path id={`vs-star-${uid}`} d={STAR} />
          </defs>
          {stars.map((st, i) => (
            <use
              key={i}
              href={`#vs-star-${uid}`}
              fillOpacity={base * st.o}
              transform={`translate(${st.x.toFixed(1)} ${st.y.toFixed(1)}) rotate(${st.r} ${st.s / 2} ${st.s / 2}) scale(${(st.s / 100).toFixed(3)})`}
            />
          ))}
        </svg>
      )}
    </div>
  );
}
