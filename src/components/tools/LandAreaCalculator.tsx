'use client';

import { useMemo, useState } from 'react';
import { AREA_UNITS, SQFT_PER, convertArea, type AreaUnit } from '@/lib/tools-math';
import { Field, Headline, Note, Num, Segmented, SelectField, ToolCard } from './kit';
import { cn } from '@/lib/utils/cn';

const fmt = (n: number) =>
  n >= 1000 ? n.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : n.toLocaleString('en-IN', { maximumFractionDigits: n < 1 ? 4 : 3 });

export function LandAreaCalculator() {
  const [mode, setMode] = useState<'convert' | 'sides'>('convert');
  const [value, setValue] = useState(2400);
  const [unit, setUnit] = useState<AreaUnit>('sqft');
  const [len, setLen] = useState(60);
  const [wid, setWid] = useState(40);
  const [sideUnit, setSideUnit] = useState<'ft' | 'm'>('ft');

  const sqft = useMemo(() => {
    if (mode === 'convert') return value * SQFT_PER[unit];
    return sideUnit === 'ft' ? len * wid : len * wid * SQFT_PER.sqm;
  }, [mode, value, unit, len, wid, sideUnit]);

  return (
    <ToolCard
      inputs={
        <>
          <Segmented
            label="How do you want to enter the area?"
            value={mode}
            onChange={setMode}
            options={[
              { k: 'convert', label: 'Convert an area' },
              { k: 'sides', label: 'From plot sides' },
            ]}
          />
          {mode === 'convert' ? (
            <>
              <SelectField id="area-unit" label="Unit" value={unit} onChange={(k) => setUnit(k as AreaUnit)} options={AREA_UNITS.map((u) => ({ k: u.k, label: u.label }))} />
              <Field
                id="area-value"
                label="Area"
                value={value}
                min={0.01}
                max={unit === 'sqft' || unit === 'sqm' || unit === 'sqyd' ? 10_00_000 : 10_000}
                step={unit === 'sqft' ? 100 : unit === 'acre' || unit === 'hectare' ? 0.25 : 1}
                decimals={3}
                suffix={AREA_UNITS.find((u) => u.k === unit)?.short}
                slider={false}
                onChange={setValue}
              />
            </>
          ) : (
            <>
              <Segmented
                label="Side unit"
                value={sideUnit}
                onChange={setSideUnit}
                options={[
                  { k: 'ft', label: 'Feet' },
                  { k: 'm', label: 'Metres' },
                ]}
              />
              <Field id="len" label="Length" value={len} min={1} max={sideUnit === 'ft' ? 2000 : 600} step={1} decimals={2} suffix={sideUnit} minLabel="1" maxLabel={sideUnit === 'ft' ? '2,000 ft' : '600 m'} onChange={setLen} />
              <Field id="wid" label="Breadth" value={wid} min={1} max={sideUnit === 'ft' ? 2000 : 600} step={1} decimals={2} suffix={sideUnit} minLabel="1" maxLabel={sideUnit === 'ft' ? '2,000 ft' : '600 m'} onChange={setWid} />
              <PlotSketch l={len} w={wid} unit={sideUnit} />
            </>
          )}
          <div className="rounded-2xl bg-sand-100 p-4 text-sm text-charcoal-700">
            <p className="font-semibold text-navy-900">Quick reference (Tamil Nadu)</p>
            <ul className="mt-2 grid gap-1 sm:grid-cols-2">
              <li>1 cent = 435.6 sq ft</li>
              <li>1 ground = 2,400 sq ft</li>
              <li>1 ground ≈ 5.51 cents</li>
              <li>1 acre = 100 cents</li>
              <li>1 sq m = 10.764 sq ft</li>
              <li>1 hectare ≈ 2.471 acres</li>
            </ul>
          </div>
        </>
      }
      results={
        <>
          <Headline label="Total area">
            <Num value={sqft} decimals={1} /> <span className="text-2xl text-white/70">sq ft</span>
          </Headline>
          <ul className="mt-8 grid grid-cols-2 gap-3">
            {AREA_UNITS.filter((u) => u.k !== 'sqft').map((u) => (
              <li key={u.k} className={cn('rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10', (u.k === 'cent' || u.k === 'ground') && 'ring-gold-500/40')}>
                <p className="text-xs text-white/60">{u.label}</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums">{fmt(convertArea(sqft, 'sqft', u.k))}</p>
              </li>
            ))}
          </ul>
          <Note onDark>Conversions use the standard values used in Tamil Nadu land documents. Your sale deed and patta show the measured extent.</Note>
        </>
      }
    />
  );
}

/** Small drawing of the plot with its sides, to scale. */
function PlotSketch({ l, w, unit }: { l: number; w: number; unit: string }) {
  const max = Math.max(l, w);
  const W = 260;
  const H = 150;
  const pw = (l / max) * (W - 60);
  const ph = (w / max) * (H - 40);
  const x = (W - pw) / 2;
  const y = (H - ph) / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-[320px]" aria-hidden>
      <rect x={x} y={y} width={pw} height={ph} rx="4" fill="rgb(249 197 31 / 0.18)" stroke="#E0A800" strokeWidth="2" />
      <text x={W / 2} y={y - 6} textAnchor="middle" fontSize="11" fill="#0D2844" fontWeight="600">
        {l} {unit}
      </text>
      <text x={x + pw + 6} y={H / 2 + 4} fontSize="11" fill="#0D2844" fontWeight="600">
        {w} {unit}
      </text>
    </svg>
  );
}
