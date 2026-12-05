'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Info } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { emi, inr, inrWords, yearlySchedule, type YearRow } from './emi-math';

/* Chart colours - validated as a pair (lightness, chroma, colour-blind
   separation) against the white card. Text never uses these colours. */
const PRINCIPAL = '#0D2844';
const INTEREST = '#F9C51F';

type Mode = 'loan' | 'price';

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function useTween(target: number, ms = 520) {
  const [value, setValue] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      from.current = target;
      setValue(target);
      return;
    }
    const a = from.current;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const cur = a + (target - a) * (1 - Math.pow(1 - k, 3));
      from.current = cur;
      setValue(cur);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function Money({ value, className }: { value: number; className?: string }) {
  const v = useTween(value);
  return <span className={cn('tabular-nums', className)}>{inr(v)}</span>;
}

/* ------------------------------------------------------------------ */
/* Slider + typed value                                                */
/* ------------------------------------------------------------------ */

function Field({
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
  minLabel: string;
  maxLabel: string;
  onChange: (n: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const shown =
    draft ??
    value.toLocaleString('en-IN', { maximumFractionDigits: decimals, minimumFractionDigits: 0 });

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
        <div>
          <label htmlFor={`${id}-input`} className="text-[15px] font-medium text-navy-900">
            {label}
          </label>
          {caption && <p className="mt-0.5 text-xs text-charcoal-500">{caption}</p>}
        </div>
        <div className="flex shrink-0 items-center rounded-xl bg-sand-100 px-3 py-2 ring-1 ring-navy-900/10 transition-shadow focus-within:bg-white focus-within:ring-brand-600 focus-within:shadow-[0_0_0_4px_rgba(13,40,68,0.12)]">
          {prefix && <span className="mr-1 text-sm font-semibold text-navy-900">{prefix}</span>}
          <input
            id={`${id}-input`}
            inputMode="decimal"
            autoComplete="off"
            value={shown}
            onFocus={(e) => {
              // Keep the visible text as it is and select it, so typing replaces it.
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
            // Width follows the text so the ₹ / % sits right next to the number.
            style={{ width: `${Math.max(shown.length, 2) + 0.6}ch` }}
            className="max-w-[8.5rem] bg-transparent text-right text-[15px] font-semibold text-navy-900 tabular-nums outline-none"
          />
          {suffix && <span className="ml-1 text-sm font-semibold text-navy-900">{suffix}</span>}
        </div>
      </div>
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
      <div className="mt-2 flex justify-between text-xs text-charcoal-500">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Donut                                                               */
/* ------------------------------------------------------------------ */

type Part = 'principal' | 'interest' | null;

function Donut({
  principal,
  interest,
  monthly,
  hover,
  setHover,
}: {
  principal: number;
  interest: number;
  monthly: number;
  hover: Part;
  setHover: (p: Part) => void;
}) {
  const total = principal + interest;
  const R = 78;
  const C = 2 * Math.PI * R;
  const GAP = interest > 0 && principal > 0 ? 2.2 : 0; // the 2px surface gap between segments
  const pLen = total ? (C * principal) / total : C;
  const iLen = C - pLen;
  const share = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  const seg = (len: number) => `${Math.max(0, len - GAP)} ${C}`;
  const centre =
    hover === 'principal'
      ? { k: 'Principal', v: principal, s: `${share(principal)}% of total` }
      : hover === 'interest'
        ? { k: 'Total interest', v: interest, s: `${share(interest)}% of total` }
        : { k: 'Monthly EMI', v: monthly, s: 'per month' };

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[250px]">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" role="img" aria-label={`Principal ${inr(principal)}, interest ${inr(interest)}`}>
        <circle cx="100" cy="100" r={R} fill="none" stroke="rgb(var(--navy-900) / 0.06)" strokeWidth="24" />
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke={PRINCIPAL}
          strokeWidth={hover === 'principal' ? 28 : 24}
          strokeDasharray={seg(pLen)}
          strokeDashoffset={0}
          onMouseEnter={() => setHover('principal')}
          onMouseLeave={() => setHover(null)}
          className="cursor-pointer transition-[stroke-dasharray,stroke-width,opacity] duration-500 ease-premium"
          style={{ opacity: hover === 'interest' ? 0.45 : 1 }}
        />
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke={INTEREST}
          strokeWidth={hover === 'interest' ? 28 : 24}
          strokeDasharray={seg(iLen)}
          strokeDashoffset={-pLen}
          onMouseEnter={() => setHover('interest')}
          onMouseLeave={() => setHover(null)}
          className="cursor-pointer transition-[stroke-dasharray,stroke-dashoffset,stroke-width,opacity] duration-500 ease-premium"
          style={{ opacity: hover === 'principal' ? 0.45 : 1 }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center" aria-live="polite">
        <p className="text-xs font-medium text-charcoal-500">{centre.k}</p>
        <Money value={centre.v} className="mt-1 font-display text-[26px] font-semibold leading-none text-navy-900 sm:text-3xl" />
        <p className="mt-1.5 text-xs text-charcoal-500">{centre.s}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Year-by-year breakdown (also the table view of the chart)           */
/* ------------------------------------------------------------------ */

function Schedule({ rows }: { rows: YearRow[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, 5);
  const maxPaid = Math.max(...rows.map((r) => r.principal + r.interest), 1);

  return (
    <div className="border-t border-navy-900/10 p-5 sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="h-card text-navy-900">Year-by-year breakdown</h3>
          <p className="mt-1.5 text-sm text-charcoal-700">How each year&apos;s payments split between principal and interest.</p>
        </div>
        <Legend compact />
      </div>

      <div className="-mx-1 mt-6 overflow-x-auto px-1">
        <table className="w-full text-left text-[12.5px] sm:text-sm">
          <thead>
            <tr className="border-b border-navy-900/10 text-xs text-charcoal-500">
              <th scope="col" className="py-3 pr-2 font-medium sm:pr-3">Year</th>
              <th scope="col" className="hidden py-3 pr-6 font-medium md:table-cell md:w-[34%]">Split</th>
              <th scope="col" className="py-3 pr-2 text-right font-medium sm:pr-3">Principal</th>
              <th scope="col" className="py-3 pr-2 text-right font-medium sm:pr-3">Interest</th>
              <th scope="col" className="py-3 text-right font-medium">Balance</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const paid = r.principal + r.interest;
              const w = (paid / maxPaid) * 100;
              return (
                <tr key={r.year} className="border-b border-navy-900/5 transition-colors hover:bg-ivory-100">
                  <td className="py-3 pr-2 font-medium text-navy-900 sm:pr-3">{r.year}</td>
                  <td className="hidden py-3 pr-6 md:table-cell">
                    <div className="flex h-2.5 gap-[2px]" style={{ width: `${w}%` }} title={`Principal ${inr(r.principal)}, interest ${inr(r.interest)}`}>
                      <span className="h-full rounded-l-[4px]" style={{ width: `${(r.principal / paid) * 100}%`, background: PRINCIPAL }} />
                      <span className="h-full rounded-r-[4px]" style={{ width: `${(r.interest / paid) * 100}%`, background: INTEREST }} />
                    </div>
                  </td>
                  <td className="py-3 pr-2 text-right tabular-nums text-charcoal-900 sm:pr-3">{inr(r.principal)}</td>
                  <td className="py-3 pr-2 text-right tabular-nums text-charcoal-900 sm:pr-3">{inr(r.interest)}</td>
                  <td className="py-3 text-right tabular-nums text-charcoal-700">{inr(r.balance)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {rows.length > 5 && (
        <button
          type="button"
          onClick={() => setAll((v) => !v)}
          className="mt-5 inline-flex items-center gap-2 rounded-lg border-2 border-brand-600 px-4 py-2 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-600 hover:text-white"
        >
          {all ? 'Show first 5 years' : `Show all ${rows.length} years`}
          <ChevronDown size={16} className={cn('transition-transform', all && 'rotate-180')} />
        </button>
      )}
    </div>
  );
}

function Legend({ compact }: { compact?: boolean }) {
  return (
    <ul className={cn('flex gap-5 text-xs text-charcoal-700', compact ? '' : 'justify-center')}>
      <li className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: PRINCIPAL }} /> Principal
      </li>
      <li className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: INTEREST }} /> Interest
      </li>
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Calculator                                                          */
/* ------------------------------------------------------------------ */

export function EmiCalculator({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<Mode>('loan');
  const [loan, setLoan] = useState(1_500_000);
  const [price, setPrice] = useState(2_000_000);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(9.5);
  const [years, setYears] = useState(15);
  const [hover, setHover] = useState<Part>(null);

  const principal = mode === 'loan' ? loan : Math.round(price * (1 - down / 100));
  const months = years * 12;

  const result = useMemo(() => {
    const monthly = emi(principal, rate, months);
    const total = monthly * months;
    return { monthly, total, interest: Math.max(0, total - principal) };
  }, [principal, rate, months]);

  const rows = useMemo(() => (compact ? [] : yearlySchedule(principal, rate, months)), [compact, principal, rate, months]);

  return (
    <div className="overflow-hidden rounded-[28px] border border-navy-900/10 bg-white shadow-[0_40px_80px_-50px_rgba(13,40,68,0.55)]">
      <div className="grid lg:grid-cols-[1.08fr_0.92fr]">
        {/* ---------------- Inputs ---------------- */}
        <div className="p-5 sm:p-10 lg:flex lg:flex-col lg:justify-center">
          <div role="tablist" aria-label="Calculate by" className="inline-flex self-start rounded-xl bg-sand-100 p-1 ring-1 ring-navy-900/10">
            {(
              [
                { k: 'loan', l: 'Loan amount' },
                { k: 'price', l: 'Plot price' },
              ] as const
            ).map((t) => (
              <button
                key={t.k}
                type="button"
                role="tab"
                aria-selected={mode === t.k}
                onClick={() => setMode(t.k)}
                className={cn(
                  'rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-300 sm:px-5',
                  mode === t.k ? 'bg-navy-900 text-white shadow-[0_8px_18px_-10px_rgba(13,40,68,0.8)]' : 'text-navy-900 hover:text-navy-700'
                )}
              >
                By {t.l.toLowerCase()}
              </button>
            ))}
          </div>

          <div className="mt-9 space-y-9">
            {mode === 'loan' ? (
              <Field
                id="emi-loan"
                label="Loan amount"
                caption={inrWords(loan)}
                value={loan}
                min={100_000}
                max={10_000_000}
                step={10_000}
                prefix="₹"
                minLabel="₹1 Lakh"
                maxLabel="₹1 Cr"
                onChange={setLoan}
              />
            ) : (
              <>
                <Field
                  id="emi-price"
                  label="Plot price"
                  caption={inrWords(price)}
                  value={price}
                  min={200_000}
                  max={20_000_000}
                  step={10_000}
                  prefix="₹"
                  minLabel="₹2 Lakh"
                  maxLabel="₹2 Cr"
                  onChange={setPrice}
                />
                <Field
                  id="emi-down"
                  label="Down payment"
                  caption={`${inrWords(price - principal)} paid by you`}
                  value={down}
                  min={10}
                  max={90}
                  step={1}
                  suffix="%"
                  minLabel="10%"
                  maxLabel="90%"
                  onChange={setDown}
                />
                <div className="flex items-center justify-between rounded-2xl border border-dashed border-navy-900/20 bg-sand-100 px-4 py-3.5">
                  <span className="text-sm text-charcoal-700">Loan amount</span>
                  <Money value={principal} className="font-semibold text-navy-900" />
                </div>
              </>
            )}

            <Field
              id="emi-rate"
              label="Interest rate"
              caption="Per year"
              value={rate}
              min={5}
              max={20}
              step={0.05}
              decimals={2}
              suffix="%"
              minLabel="5%"
              maxLabel="20%"
              onChange={setRate}
            />
            <Field
              id="emi-years"
              label="Loan tenure"
              caption={`${months} monthly instalments`}
              value={years}
              min={1}
              max={30}
              step={1}
              suffix="yrs"
              minLabel="1 year"
              maxLabel="30 years"
              onChange={(n) => setYears(Math.round(n))}
            />
          </div>
        </div>

        {/* ---------------- Results ---------------- */}
        <div className="relative border-t border-navy-900/10 bg-sand-100/60 p-5 sm:p-10 lg:border-l lg:border-t-0">
          <Donut principal={principal} interest={result.interest} monthly={result.monthly} hover={hover} setHover={setHover} />

          <ul className="mt-6 grid grid-cols-2 gap-3">
            {(
              [
                { k: 'principal', label: 'Principal', v: principal, color: PRINCIPAL },
                { k: 'interest', label: 'Interest', v: result.interest, color: INTEREST },
              ] as const
            ).map((x) => (
              <li key={x.k}>
                <button
                  type="button"
                  onMouseEnter={() => setHover(x.k)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(x.k)}
                  onBlur={() => setHover(null)}
                  className={cn(
                    'w-full rounded-2xl border bg-white px-4 py-3 text-left transition-colors',
                    hover === x.k ? 'border-gold-500/60' : 'border-navy-900/10'
                  )}
                >
                  <span className="flex items-center gap-2 text-xs text-charcoal-500">
                    <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: x.color }} />
                    {x.label}
                  </span>
                  <Money value={x.v} className="mt-1 block text-[15px] font-semibold text-navy-900" />
                </button>
              </li>
            ))}
          </ul>

          <dl className="mt-6 divide-y divide-navy-900/10 text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-charcoal-700">Monthly EMI</dt>
              <dd>
                <Money value={result.monthly} className="text-lg font-semibold text-navy-900" />
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-charcoal-700">Total interest</dt>
              <dd>
                <Money value={result.interest} className="font-medium text-charcoal-900" />
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-charcoal-700">Total amount payable</dt>
              <dd>
                <Money value={result.total} className="font-medium text-charcoal-900" />
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/enquire"
              className="group inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700"
            >
              Book a site visit <ArrowRight size={16} className="text-white transition-transform group-hover:translate-x-1" />
            </Link>
            {compact && (
              <Link
                href="/emi-calculator"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-brand-600 bg-white px-5 py-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-600 hover:text-white"
              >
                Yearly breakdown
              </Link>
            )}
          </div>

          <p className="mt-5 flex gap-2 text-xs leading-relaxed text-charcoal-500">
            <Info size={14} className="mt-0.5 shrink-0" />
            For planning only. Your lender&apos;s rate, fees and terms decide the actual EMI.
          </p>
        </div>
      </div>

      {!compact && rows.length > 0 && <Schedule rows={rows} />}
    </div>
  );
}
