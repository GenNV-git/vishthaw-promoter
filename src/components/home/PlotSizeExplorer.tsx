'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Lets buyers compare plot sizes across the Green Paradise range (875 to
 * 2,400 sq ft). Each size is
 * converted into the units people in Tamil Nadu actually use (cents and
 * grounds) and drawn to scale - square side is proportional to the square
 * root of the area, so the visual comparison is honest.
 */
const SIZES = [
  { sqft: 875, fits: 'A compact plot for a cosy two-bedroom home, built up over two floors.' },
  { sqft: 1200, fits: 'Typically suits a two-bedroom single-storey home with a small sit-out.' },
  { sqft: 1800, fits: 'A three-bedroom home with a car porch and space for a garden.' },
  { sqft: 2400, fits: 'One full ground: a spacious villa with room to extend upwards or outwards.' },
];

const fmt = (n: number, d = 2) =>
  n.toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d });

export function PlotSizeExplorer() {
  const [active, setActive] = useState(1);
  const max = SIZES[SIZES.length - 1].sqft;
  const box = 300;
  const s = SIZES[active];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
      <div>
        <div role="tablist" aria-label="Plot size" className="flex flex-wrap gap-2">
          {SIZES.map((x, i) => (
            <button
              key={x.sqft}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={cn(
                'rounded-lg border px-4 py-2 text-sm font-semibold transition-all duration-300 ease-premium sm:px-5',
                i === active
                  ? 'border-navy-900 bg-navy-900 text-white shadow-[0_10px_24px_-12px_rgba(13,40,68,0.8)]'
                  : 'border-navy-900/15 bg-white text-navy-900 hover:border-navy-900/40'
              )}
            >
              {x.sqft.toLocaleString('en-IN')} sq ft
            </button>
          ))}
        </div>

        <div key={s.sqft} className="mt-8 animate-[vs-rise_0.6s_var(--ease-premium)_both]">
          <p className="font-display text-5xl font-semibold text-navy-900 sm:text-6xl">
            {s.sqft.toLocaleString('en-IN')}
            <span className="ml-2 text-xl text-charcoal-500 sm:text-2xl">sq ft</span>
          </p>
          <dl className="mt-6 grid grid-cols-3 divide-x divide-navy-900/10 rounded-xl border border-navy-900/10 bg-sand-100/60">
            {[
              { k: 'Cents', v: fmt(s.sqft / 435.6) },
              { k: 'Grounds', v: fmt(s.sqft / 2400) },
              { k: 'Sq metres', v: fmt(s.sqft * 0.092903, 1) },
            ].map((u) => (
              <div key={u.k} className="px-3 py-4 sm:px-5">
                <dt className="text-xs text-charcoal-500">{u.k}</dt>
                <dd className="mt-1 font-display text-lg font-semibold text-navy-900 sm:text-xl">{u.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 leading-relaxed text-charcoal-700">{s.fits}</p>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[420px]">
        <svg
          viewBox={`-20 -20 ${box + 60} ${box + 60}`}
          className="h-auto w-full"
          role="img"
          aria-label={`${s.sqft} square feet shown to scale against the other plot sizes`}
        >
          {[...SIZES].reverse().map((x) => {
            const i = SIZES.indexOf(x);
            const side = box * Math.sqrt(x.sqft / max);
            const on = i === active;
            return (
              <g key={x.sqft}>
                <rect
                  x="0"
                  y={box - side}
                  width={side}
                  height={side}
                  rx="3"
                  fill="rgb(var(--gold-400))"
                  fillOpacity={on ? 0.22 : 0}
                  stroke={on ? 'rgb(var(--gold-600))' : 'rgb(var(--navy-900))'}
                  strokeOpacity={on ? 1 : 0.22}
                  strokeWidth={on ? 2 : 1}
                  strokeDasharray={on ? undefined : '4 5'}
                  style={{ transition: 'all .6s var(--ease-premium)' }}
                />
                <text
                  x={side - 8}
                  y={box - side + 18}
                  textAnchor="end"
                  fontSize="11"
                  fill={on ? 'rgb(var(--gold-700))' : 'rgb(var(--charcoal-500))'}
                  fontFamily="var(--font-body)"
                >
                  {x.sqft}
                </text>
              </g>
            );
          })}
          <line x1="0" y1={box + 18} x2={box} y2={box + 18} stroke="rgb(var(--navy-900))" strokeOpacity=".3" />
          <text
            x={box / 2}
            y={box + 34}
            textAnchor="middle"
            fontSize="11"
            fill="rgb(var(--charcoal-500))"
            fontFamily="var(--font-body)"
          >
            drawn to scale by area
          </text>
        </svg>
      </div>
    </div>
  );
}
