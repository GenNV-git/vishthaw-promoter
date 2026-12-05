'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { inr } from '@/components/emi/emi-math';

/* ------------------------------------------------------------------
   Shared pieces for every calculator: typed + slider fields, toggles,
   result cards and a small line chart. Same look as the EMI calculator.
   ------------------------------------------------------------------ */

export function useTween(target: number, ms = 480) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      const n = a + (target - a) * e;
      setV(n);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = target;
    };
  }, [target, ms]);
  return v;
}

export function Money({ value, className }: { value: number; className?: string }) {
  const v = useTween(value);
  return <span className={cn('tabular-nums', className)}>{inr(v)}</span>;
}

export function Num({ value, decimals = 0, className }: { value: number; decimals?: number; className?: string }) {
  const v = useTween(value);
  return (
    <span className={cn('tabular-nums', className)}>
      {v.toLocaleString('en-IN', { maximumFractionDigits: decimals, minimumFractionDigits: 0 })}
    </span>
  );
}

/** Lakh / crore words for captions: ₹12.5 Lakh, ₹1.2 Cr */
export function words(n: number) {
  const t = (x: number) => x.toFixed(2).replace(/\.?0+$/, '');
  if (Math.abs(n) >= 1e7) return `₹${t(n / 1e7)} Cr`;
  if (Math.abs(n) >= 1e5) return `₹${t(n / 1e5)} Lakh`;
  return inr(n);
}

/* ------------------------------- field ------------------------------- */

export function Field({
  id,
  label,
  caption,
  value,
  min,
  max,
  step,
  decimals = 0,
  prefix,
  suffix,
  minLabel,
  maxLabel,
  slider = true,
  onChange,
}: {
  id: string;
  label: string;
  caption?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  minLabel?: string;
  maxLabel?: string;
  slider?: boolean;
  onChange: (n: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const shown = draft ?? value.toLocaleString('en-IN', { maximumFractionDigits: decimals, minimumFractionDigits: 0 });
  const parse = (raw: string) => {
    const n = parseFloat(raw.replace(/[^0-9.]/g, ''));
    return Number.isFinite(n) ? n : null;
  };
  const clamp = (n: number) => {
    const c = Math.min(max, Math.max(min, n));
    const f = Math.pow(10, decimals);
    return Math.round(c * f) / f;
  };
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <label htmlFor={`${id}-input`} className="text-[15px] font-medium text-navy-900">
            {label}
          </label>
          {caption && <p className="mt-0.5 text-xs text-charcoal-500">{caption}</p>}
        </div>
        <div className="flex shrink-0 items-center rounded-xl bg-sand-100 px-3 py-2 ring-1 ring-navy-900/10 transition-shadow focus-within:bg-white focus-within:ring-navy-900/40 focus-within:shadow-[0_0_0_4px_rgba(13,40,68,0.08)]">
          {prefix && <span className="mr-1 text-sm font-semibold text-navy-900">{prefix}</span>}
          <input
            id={`${id}-input`}
            inputMode="decimal"
            autoComplete="off"
            value={shown}
            onFocus={(e) => {
              setDraft(e.target.value);
              e.target.select();
            }}
            onChange={(e) => {
              setDraft(e.target.value);
              const n = parse(e.target.value);
              if (n !== null && n >= min && n <= max) onChange(clamp(n));
            }}
            onBlur={(e) => {
              const n = parse(e.target.value);
              if (n !== null) onChange(clamp(n));
              setDraft(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
            style={{ width: `${Math.max(shown.length, 2) + 0.6}ch` }}
            className="max-w-[9rem] bg-transparent text-right text-[15px] font-semibold text-navy-900 tabular-nums outline-none"
          />
          {suffix && <span className="ml-1 text-sm font-semibold text-navy-900">{suffix}</span>}
        </div>
      </div>
      {slider && (
        <>
          <input
            id={id}
            type="range"
            aria-label={label}
            min={min}
            max={max}
            step={step}
            value={Math.min(max, Math.max(min, value))}
            onChange={(e) => onChange(Number(e.target.value))}
            className="emi-range mt-5"
            style={{ ['--pct' as string]: `${pct}%` }}
          />
          {(minLabel || maxLabel) && (
            <div className="mt-2 flex justify-between text-xs text-charcoal-500">
              <span>{minLabel}</span>
              <span>{maxLabel}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ------------------------------ toggles ------------------------------ */

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: { k: T; label: string }[];
  onChange: (k: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex flex-wrap rounded-xl bg-sand-100 p-1 ring-1 ring-navy-900/10', className)}>
      {options.map((o) => (
        <button
          key={o.k}
          type="button"
          role="radio"
          aria-checked={value === o.k}
          onClick={() => onChange(o.k)}
          className={cn(
            'rounded-lg px-3.5 py-2 text-sm font-semibold transition-all duration-300 sm:px-4',
            value === o.k ? 'bg-navy-900 text-white shadow-[0_8px_18px_-10px_rgba(13,40,68,0.8)]' : 'text-navy-900 hover:text-navy-700'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { k: string; label: string }[];
  onChange: (k: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="text-[15px] font-medium text-navy-900">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl bg-sand-100 px-3 py-2.5 text-[15px] font-semibold text-navy-900 outline-none ring-1 ring-navy-900/10 focus:ring-navy-900/40"
      >
        {options.map((o) => (
          <option key={o.k} value={o.k}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ------------------------------ layout ------------------------------ */

/** Inputs on the left, results on a navy panel on the right. */
export function ToolCard({ inputs, results, className }: { inputs: ReactNode; results: ReactNode; className?: string }) {
  return (
    <div className={cn('overflow-hidden rounded-[28px] border border-navy-900/10 bg-white shadow-[0_40px_80px_-50px_rgba(13,40,68,0.55)]', className)}>
      <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-8 p-5 sm:p-9">{inputs}</div>
        <div className="relative overflow-hidden bg-navy-950 p-5 text-white sm:p-9">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.05)_1px,transparent_1.2px)] [background-size:18px_18px]" />
          <div className="relative">{results}</div>
        </div>
      </div>
    </div>
  );
}

/** The headline figure on the results panel. */
export function Headline({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">{label}</p>
      <p className="mt-2 font-display text-[40px] font-semibold leading-none sm:text-5xl">{children}</p>
      {sub && <p className="mt-3 text-sm text-white/70">{sub}</p>}
    </div>
  );
}

export function Rows({ rows }: { rows: { k: ReactNode; v: ReactNode; strong?: boolean }[] }) {
  return (
    <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">
      {rows.map((r, i) => (
        <div key={i} className="flex items-baseline justify-between gap-4 py-3">
          <dt className={cn('text-sm', r.strong ? 'font-semibold text-white' : 'text-white/70')}>{r.k}</dt>
          <dd className={cn('text-right tabular-nums', r.strong ? 'font-display text-xl font-semibold text-gold-400' : 'font-semibold text-white')}>{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Note({ children, onDark }: { children: ReactNode; onDark?: boolean }) {
  return (
    <p className={cn('mt-6 flex items-start gap-2 text-xs leading-relaxed', onDark ? 'text-white/55' : 'text-charcoal-500')}>
      <Info size={14} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/* ---------------------------- line chart ---------------------------- */

/** Two (or more) series over years, drawn in plain SVG for the dark panel. */
export function LineChart({
  series,
  labels,
  height = 170,
}: {
  series: { name: string; color: string; values: number[] }[];
  labels: string[];
  height?: number;
}) {
  const W = 420;
  const H = height;
  const pad = { l: 6, r: 6, t: 10, b: 22 };
  const all = series.flatMap((s) => s.values);
  const max = Math.max(1, ...all);
  const min = Math.min(0, ...all);
  const n = Math.max(1, labels.length - 1);
  const x = (i: number) => pad.l + (i / n) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min || 1)) * (H - pad.t - pad.b);
  return (
    <figure className="mt-8">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={series.map((s) => s.name).join(' and ') + ' over time'}>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + (1 - f) * (H - pad.t - pad.b)} y2={pad.t + (1 - f) * (H - pad.t - pad.b)} stroke="rgba(255,255,255,0.08)" />
        ))}
        {min < 0 && <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="rgba(255,255,255,0.25)" strokeDasharray="3 4" />}
        {series.map((s) => (
          <g key={s.name}>
            <path
              d={s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}
              fill="none"
              stroke={s.color}
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx={x(s.values.length - 1)} cy={y(s.values[s.values.length - 1] ?? 0)} r="4" fill={s.color} />
          </g>
        ))}
        {labels.map((l, i) =>
          i === 0 || i === labels.length - 1 || (labels.length > 8 && i % Math.ceil(labels.length / 5) === 0) || labels.length <= 8 ? (
            <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'} fontSize="10" fill="rgba(255,255,255,0.5)">
              {l}
            </text>
          ) : null
        )}
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-white/70">
        {series.map((s) => (
          <span key={s.name} className="inline-flex items-center gap-1.5">
            <span className="h-2 w-4 rounded-full" style={{ background: s.color }} /> {s.name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
