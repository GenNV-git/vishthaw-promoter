'use client';

import { isPlot, plotLabel, unitName } from '@/lib/layouts/types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Box,
  Cctv,
  CheckCircle2,
  Compass,
  Loader2,
  Map as MapIcon,
  MousePointerClick,
  RotateCcw,
  X,
  ArrowDown,
  Lock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { prefetchLeads, submitEnquiry } from '@/lib/leads-client';
import { sfx, soundOn, setSoundOn } from '@/lib/sound/sfx';
import { isValidIndianMobile } from '@/lib/utils/phone';
import { cents, sqft, statusOf, type LayoutPlot, type PlotStatus, type SiteLayout } from '@/lib/layouts';
import { cn } from '@/lib/utils/cn';
import type { ViewMode } from './PlotScene';
import { PlanChart } from './PlanChart';
import Link from 'next/link';
// Optional extra link per plot (e.g. a home design); none for now.
const vastuHomeHref = (_projectId: string | undefined, _no: number): string | null => null;

const PlotScene = dynamic(() => import('./PlotScene'), {
  ssr: false,
  loading: () => <StageLoading />,
});

const MAX_PLOTS = 4;

const STATUS_STYLE: Record<PlotStatus | 'selected', { label: string; swatch: string }> = {
  available: { label: 'Available', swatch: 'bg-[#eaf2f9]' },
  selected: { label: 'Your pick', swatch: 'bg-gold-500' },
  reserved: { label: 'Reserved', swatch: 'bg-[#5f6f86]' },
  sold: { label: 'Booked', swatch: 'bg-[#3a4559] ring-1 ring-ivory-100/20' },
};

const fmt = (n: number) => n.toLocaleString('en-IN');
const facingText = (p: LayoutPlot) =>
  p.facing.length > 1 ? `${p.facing.join(' & ')} (corner)` : `${p.facing[0]} facing`;

/**
 * PLOT-BOOKING - the theatre-style plot picker: a 3D model of the layout,
 * a 2D plot chart, and a booking request form. Availability comes from
 * Admin -> Plot availability (project.plotStatus).
 */
export function PlotBooking({
  layout,
  projectId,
  plotStatus,
}: {
  layout: SiteLayout;
  projectId: string;
  plotStatus?: Record<string, PlotStatus>;
}) {
  const status = useMemo(() => {
    const m: Record<number, PlotStatus> = {};
    layout.plots.forEach((p) => (m[p.no] = statusOf(plotStatus, p.no, layout)));
    return m;
  }, [layout, plotStatus]);

  const byNo = useMemo(() => new Map(layout.plots.map((p) => [p.no, p])), [layout]);
  const counts = useMemo(() => {
    const c = { available: 0, reserved: 0, sold: 0 };
    layout.plots.filter(isPlot).forEach((p) => (c[status[p.no]] += 1));
    return c;
  }, [status, layout]);

  const [selected, setSelected] = useState<number[]>([]);
  const [hover, setHover] = useState<{ no: number; x: number; y: number } | null>(null);
  const [view, setView] = useState<ViewMode>('orbit');
  const [resetKey, setResetKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [compact, setCompact] = useState(false);
  // phones and tablets: no hover, so a tapped plot shows its card instead
  const [touch, setTouch] = useState(false);
  const [cardNo, setCardNo] = useState<number | null>(null);
  // picker sounds on/off (shared with the opening chime); read after mount
  const [sound, setSound] = useState(true);
  useEffect(() => setSound(soundOn()), []);
  const compassRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      setWebgl(Boolean(c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      setWebgl(false);
    }
    const mq = window.matchMedia('(max-width: 767px)');
    const tq = window.matchMedia('(hover: none)');
    const on = () => {
      setCompact(mq.matches);
      setTouch(tq.matches);
    };
    on();
    mq.addEventListener('change', on);
    tq.addEventListener('change', on);
    return () => {
      mq.removeEventListener('change', on);
      tq.removeEventListener('change', on);
    };
  }, []);

  const say = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const pick = useCallback(
    (no: number) => {
      const s = status[no];
      if (s !== 'available') {
        sfx('deny');
        const pl = byNo.get(no);
        say(`${pl ? unitName(pl) : `Plot ${no}`} is ${s === 'sold' ? 'already booked' : 'reserved'}.`);
        return;
      }
      // the sound is chosen here, from the current picks, so it plays once
      if (selected.includes(no)) sfx('unpick');
      else sfx(selected.length >= MAX_PLOTS ? 'deny' : 'pick');
      setSelected((cur) => {
        if (cur.includes(no)) return cur.filter((n) => n !== no);
        if (cur.length >= MAX_PLOTS) {
          say(`You can request up to ${MAX_PLOTS} plots at a time.`);
          return cur;
        }
        return [...cur, no];
      });
    },
    [status, say, selected, byNo]
  );

  // a whisper of a tick each time the pointer moves onto a new plot (not more than ~12 a second)
  const lastHover = useRef<{ no: number | null; at: number }>({ no: null, at: 0 });
  const hover3d = useCallback((h: { no: number; x: number; y: number } | null) => {
    const no = h?.no ?? null;
    if (no !== null && no !== lastHover.current.no) {
      const now = performance.now();
      if (now - lastHover.current.at > 80) sfx('hover');
      lastHover.current.at = now;
    }
    lastHover.current.no = no;
    setHover(h);
  }, []);

  const pickFrom3d = useCallback(
    (no: number) => {
      pick(no);
      if (touch) {
        setHover(null);
        setCardNo(no);
      }
    },
    [pick, touch]
  );

  const hovered = hover && !touch ? byNo.get(hover.no) : null;
  const carded = touch && cardNo != null ? byNo.get(cardNo) ?? null : null;
  const chosen = selected.map((n) => byNo.get(n)!).filter(Boolean);
  const totalSqm = chosen.reduce((s, p) => s + p.areaSqm, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
      {/* ======================= 3D stage ======================= */}
      <div className="min-w-0">
        <div ref={stageRef} className="relative h-[68vh] min-h-[440px] overflow-hidden rounded-[28px] border border-white/10 bg-[radial-gradient(ellipse_at_50%_20%,#1b3157_0%,#0a1a31_55%,#06101f_100%)] shadow-[0_40px_80px_-50px_rgba(0,0,0,0.9)] md:h-[640px]">
          {webgl === false ? (
            <div className="flex h-full flex-col items-center justify-center p-8 text-center text-ivory-100/75">
              <MapIcon className="text-gold-300" />
              <p className="mt-3 max-w-sm text-sm">
                Your browser can&apos;t show the 3D view. Use the plot chart below to choose your plot.
              </p>
            </div>
          ) : webgl ? (
            <PlotScene
              layout={layout}
              status={status}
              selected={selected}
              onPick={pickFrom3d}
              onHover={touch ? undefined : hover3d}
              view={view}
              resetKey={resetKey}
              compassRef={compassRef}
              compact={compact}
            />
          ) : (
            <StageLoading />
          )}

          {/* top-left: title */}
          <div className="pointer-events-none absolute left-4 top-4 hidden rounded-2xl border border-white/10 bg-navy-950/55 px-4 py-3 backdrop-blur-md sm:left-5 sm:top-5 sm:block">
            <p className="text-[11px] font-medium tracking-[0.18em] text-gold-300">{layout.projectName.toUpperCase()}</p>
            <p className="mt-0.5 text-sm text-ivory-100/80">
              {layout.plots.filter(isPlot).length} plots · {fmt(layout.siteAreaSqm)} m² site
            </p>
          </div>

          {/* top-right: view controls + compass */}
          <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-start justify-end gap-2 sm:left-auto sm:right-5 sm:top-5">
            <div className="pointer-events-auto flex overflow-hidden rounded-xl border border-white/10 bg-navy-950/60 backdrop-blur-md">
              {(
                [
                  { v: 'orbit', label: '3D', Icon: Box },
                  { v: 'top', label: 'Top', Icon: MapIcon },
                ] as const
              ).map(({ v, label, Icon }) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    if (v !== view) sfx('view');
                    setView(v);
                    setResetKey((k) => k + 1);
                  }}
                  aria-pressed={view === v}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors',
                    view === v ? 'bg-gold-500 text-navy-950' : 'text-ivory-100/75 hover:text-ivory-100'
                  )}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  sfx('view');
                  setResetKey((k) => k + 1);
                }}
                aria-label="Reset view"
                className="border-l border-white/10 px-3 text-ivory-100/75 transition-colors hover:text-ivory-100"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !sound;
                  setSoundOn(next);
                  setSound(next);
                  if (next) sfx('pick');
                }}
                aria-pressed={sound}
                aria-label={sound ? 'Turn sounds off' : 'Turn sounds on'}
                title={sound ? 'Sounds on' : 'Sounds off'}
                className="border-l border-white/10 px-3 text-ivory-100/75 transition-colors hover:text-ivory-100"
              >
                {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>
            </div>
            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-white/10 bg-navy-950/60 backdrop-blur-md" title="North">
              <div ref={compassRef} className="relative flex h-7 w-7 items-center justify-center">
                <span className="absolute -top-0.5 text-[9px] font-bold text-gold-300">N</span>
                <Compass size={18} className="text-ivory-100/70" />
              </div>
            </div>
          </div>

          {/* bottom-left: legend */}
          <div
            className={cn(
              'pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap gap-x-3.5 gap-y-1.5 rounded-xl border border-white/10 bg-navy-950/55 px-3.5 py-2.5 text-[11px] text-ivory-100/80 backdrop-blur-md transition-opacity duration-300 sm:bottom-5 sm:left-5 sm:right-auto',
              carded && 'opacity-0'
            )}
          >
            {(['available', 'selected', 'reserved', 'sold'] as const).map((k) => (
              <span key={k} className="flex items-center gap-1.5">
                <span className={cn('h-2.5 w-2.5 rounded-[3px]', STATUS_STYLE[k].swatch)} />
                {STATUS_STYLE[k].label}
                {k !== 'selected' && <span className="text-ivory-100/45">{counts[k]}</span>}
              </span>
            ))}
            {(layout.lights?.length ?? 0) > 0 && (
              <span className="flex items-center gap-1.5">
                <Cctv size={13} className="text-gold-300" /> CCTV
              </span>
            )}
          </div>

          {/* bottom-right hint */}
          <div className="pointer-events-none absolute bottom-5 right-5 hidden items-center gap-2 rounded-xl border border-white/10 bg-navy-950/55 px-3.5 py-2.5 text-[11px] text-ivory-100/65 backdrop-blur-md md:flex">
            <MousePointerClick size={14} className="text-gold-300" /> Drag to turn · scroll to zoom · click a plot to pick it
          </div>

          {/* hover card */}
          {hovered && hover && (
            <div
              className="pointer-events-none absolute z-10 w-56 rounded-2xl border border-white/15 bg-navy-950/85 p-3.5 text-ivory-100 shadow-xl backdrop-blur-md"
              style={{
                left: hover.x + 16,
                top: hover.y + 16,
                // flip the card so it never runs off the stage
                transform: `translate(${hover.x > (stageRef.current?.clientWidth ?? 800) - 260 ? 'calc(-100% - 32px)' : '0'}, ${
                  hover.y > (stageRef.current?.clientHeight ?? 600) - 170 ? 'calc(-100% - 32px)' : '0'
                })`,
              }}
            >
              <div className="flex items-center justify-between">
                <p className="font-display text-lg">{unitName(hovered)}</p>
                <StatusPill s={selected.includes(hovered.no) ? 'selected' : status[hovered.no]} />
              </div>
              <p className="mt-1.5 text-xs text-ivory-100/70">{hovered.size}</p>
              <p className="mt-0.5 text-xs text-ivory-100/70">
                ≈ {fmt(sqft(hovered.areaSqm))} sq ft · {cents(hovered.areaSqm).toFixed(2)} cents
              </p>
              <p className="mt-0.5 text-xs text-gold-300/90">{facingText(hovered)}</p>
              {vastuHomeHref(layout.projectId, hovered.no) && (
                <p className="mt-2 border-t border-white/10 pt-2 text-[11px] text-ivory-100/60">Vastu home design available · click to pick</p>
              )}
            </div>
          )}

          {/* phones: card for the plot that was just tapped */}
          <AnimatePresence>
            {carded && (
              <motion.div
                key="tap-card"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-3 bottom-3 z-20 rounded-2xl border border-white/15 bg-navy-950/90 p-4 text-ivory-100 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
                role="dialog"
                aria-label={`${unitName(carded)} details`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <p className="font-display text-2xl leading-none">{unitName(carded)}</p>
                    <StatusPill s={selected.includes(carded.no) ? 'selected' : status[carded.no]} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCardNo(null)}
                    aria-label="Close plot details"
                    className="-mr-1 -mt-1 rounded-full p-1.5 text-ivory-100/60 transition-colors hover:bg-white/10 hover:text-ivory-100"
                  >
                    <X size={16} />
                  </button>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
                  <div>
                    <dt className="text-ivory-100/45">Size</dt>
                    <dd className="mt-0.5 font-medium leading-snug">{carded.size}</dd>
                  </div>
                  <div>
                    <dt className="text-ivory-100/45">Area</dt>
                    <dd className="mt-0.5 font-medium leading-snug">
                      ≈ {fmt(sqft(carded.areaSqm))} sq ft
                      <span className="block text-ivory-100/55">{cents(carded.areaSqm).toFixed(2)} cents</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ivory-100/45">Facing</dt>
                    <dd className="mt-0.5 font-medium leading-snug text-gold-300">{facingText(carded)}</dd>
                  </div>
                </dl>
                {vastuHomeHref(layout.projectId, carded.no) && (
                  <Link
                    href={vastuHomeHref(layout.projectId, carded.no)!}
                    className="mt-3 flex items-center justify-between rounded-xl border border-gold-400/30 bg-gold-500/10 px-3 py-2 text-xs font-semibold text-gold-300"
                  >
                    See a vastu home on plot {plotLabel(carded)} <span aria-hidden>→</span>
                  </Link>
                )}
                {status[carded.no] === 'available' ? (
                  <div className="mt-3.5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => pick(carded.no)}
                      className={cn(
                        'flex-1 rounded-full border px-3 py-2.5 text-xs font-semibold transition-colors',
                        selected.includes(carded.no)
                          ? 'border-white/20 text-ivory-100/85 hover:border-white/40'
                          : 'border-gold-400/60 text-gold-300 hover:border-gold-300'
                      )}
                    >
                      {selected.includes(carded.no) ? 'Remove pick' : 'Add to my picks'}
                    </button>
                    {chosen.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCardNo(null);
                          formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-b from-gold-300 to-gold-600 px-3 py-2.5 text-xs font-semibold text-navy-950"
                      >
                        Book {chosen.length > 1 ? `${chosen.length} plots` : 'now'} <ArrowDown size={14} />
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-ivory-100/60">This plot is not open for booking. Tap a cream-coloured plot to choose one.</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* toast */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-16 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/15 bg-navy-950/90 px-4 py-2 text-xs text-ivory-100 backdrop-blur-md md:bottom-20"
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>

          {/* phones: jump to the form once something is picked */}
          {chosen.length > 0 && !carded && (
            <button
              type="button"
              onClick={() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="absolute bottom-[92px] right-4 z-10 flex items-center gap-2 rounded-full bg-gold-500 px-4 py-2.5 text-xs font-semibold text-navy-950 shadow-lg sm:bottom-20 lg:hidden"
            >
              {chosen.length} picked · Book <ArrowDown size={14} />
            </button>
          )}
        </div>

        {/* ======================= 2D plot chart ======================= */}
        <SeatChart layout={layout} status={status} selected={selected} onPick={pick} />
      </div>

      {/* ======================= booking panel ======================= */}
      <div ref={formRef} className="scroll-mt-24 lg:sticky lg:top-28 lg:self-start">
        <BookingPanel
          layout={layout}
          projectId={projectId}
          chosen={chosen}
          totalSqm={totalSqm}
          onRemove={(n) => {
            sfx('unpick');
            setSelected((cur) => cur.filter((x) => x !== n));
          }}
          onDone={() => setSelected([])}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StageLoading() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-ivory-100/60">
      <Loader2 className="animate-spin text-gold-300" />
      <p className="text-sm">Building the 3D layout…</p>
    </div>
  );
}

function StatusPill({ s }: { s: PlotStatus | 'selected' }) {
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[10px] font-semibold',
        s === 'available' && 'bg-emerald-400/15 text-emerald-300',
        s === 'selected' && 'bg-gold-500 text-navy-950',
        s === 'reserved' && 'bg-amber-200/15 text-amber-200',
        s === 'sold' && 'bg-ivory-100/10 text-ivory-100/60'
      )}
    >
      {STATUS_STYLE[s].label}
    </span>
  );
}

/** The theatre-style chart: two columns of plots with the main road as the aisle. */
function SeatChart({
  layout,
  status,
  selected,
  onPick,
}: {
  layout: SiteLayout;
  status: Record<number, PlotStatus>;
  selected: number[];
  onPick: (no: number) => void;
}) {
  const seat = (no: number) => {
    const s = status[no];
    const on = selected.includes(no);
    return (
      <button
        key={no}
        type="button"
        onClick={() => onPick(no)}
        aria-pressed={on}
        aria-label={`Plot ${no}, ${on ? 'selected' : s}`}
        className={cn(
          'flex h-9 flex-1 items-center justify-center rounded-md text-xs font-semibold transition-all duration-200 sm:h-10',
          on && 'bg-gold-500 text-navy-950 shadow-[0_0_0_2px_rgba(249,197,31,0.6),0_8px_18px_-8px_rgba(249,197,31,0.9)]',
          !on && s === 'available' && 'bg-[#eaf2f9] text-navy-900 hover:-translate-y-0.5 hover:bg-white',
          !on && s === 'reserved' && 'cursor-not-allowed bg-[#5f6f86] text-ivory-100/80',
          !on && s === 'sold' && 'cursor-not-allowed bg-[#3a4559] text-ivory-100/45 line-through'
        )}
      >
        {no}
      </button>
    );
  };

  const chart = layout.chart;
  if (!chart) {
    return (
      <div className="mt-6 rounded-[28px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl sm:p-7">
        <p className="font-display text-xl text-ivory-100">Plot chart</p>
        <p className="mt-1 text-sm text-ivory-100/55">The layout plan, drawn to scale. North is at the top. Tap a plot to pick it.</p>
        <div className="mx-auto mt-6 max-w-[720px]">
          <PlanChart layout={layout} status={status} selected={selected} onPick={onPick} theme="dark" />
        </div>
      </div>
    );
  }
  const rows = Math.max(chart.left.length, chart.right.length);
  return (
    <div className="mt-6 rounded-[28px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-xl text-ivory-100">Plot chart</p>
          <p className="mt-1 text-sm text-ivory-100/55">The same layout, laid out like a seating chart. North is at the top.</p>
        </div>
      </div>

      <div className="mx-auto mt-6 max-w-[560px]">
        <div className="mb-3 rounded-lg border border-gold-500/30 bg-gold-500/10 py-2 text-center text-[11px] font-semibold tracking-[0.2em] text-gold-300">
          {chart.top.toUpperCase()}
        </div>
        <div className="grid grid-cols-[1fr_44px_1fr] gap-x-2 gap-y-1.5 sm:grid-cols-[1fr_64px_1fr]">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i} className="contents">
              <div className="flex gap-1.5">{(chart.left[i] ?? []).map(seat)}</div>
              <div className="relative flex items-center justify-center">
                <span className="absolute inset-y-[-3px] left-1/2 w-px -translate-x-1/2 border-l border-dashed border-gold-500/40" />
                {i === Math.floor(rows / 2) && (
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-180 whitespace-nowrap rounded bg-[#0e1c33] px-0.5 py-1.5 text-[9px] font-semibold tracking-[0.2em] text-gold-300/80 [writing-mode:vertical-rl]">
                    {chart.middle.toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex gap-1.5">{(chart.right[i] ?? []).map(seat)}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-lg border border-white/10 py-2 text-center text-[11px] font-semibold tracking-[0.2em] text-ivory-100/45">
          {chart.bottom.toUpperCase()}
        </div>
      </div>
    </div>
  );
}

function BookingPanel({
  layout,
  projectId,
  chosen,
  totalSqm,
  onRemove,
  onDone,
}: {
  layout: SiteLayout;
  projectId: string;
  chosen: LayoutPlot[];
  totalSqm: number;
  onRemove: (no: number) => void;
  onDone: () => void;
}) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const [sentPlots, setSentPlots] = useState<string[]>([]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!chosen.length) return setError('Pick at least one plot first.');
    if (!name.trim()) return setError('Please enter your name.');
    if (!isValidIndianMobile(mobile)) return setError('Please enter a valid mobile number.');
    setError('');
    setState('sending');
    const lines = chosen
      .map((p) => `${unitName(p)} (${p.size}, approx. ${fmt(sqft(p.areaSqm))} sq ft, ${facingText(p)})`)
      .join('; ');
    try {
      await submitEnquiry({
        name,
        mobileNumber: mobile,
        projectId,
        source: 'enquire',
        message: `Plot booking request - ${layout.projectName}: ${lines}.`,
      });
      setSentPlots(chosen.map((p) => unitName(p)));
      setState('sent');
      sfx('success');
      onDone();
    } catch {
      setState('error');
    }
  }

  const shell =
    'relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.05] p-6 text-ivory-100 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-7';

  if (state === 'sent') {
    return (
      <div className={cn(shell, 'text-center')}>
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-500/15">
          <CheckCircle2 className="text-gold-300" size={30} />
        </span>
        <p className="mt-4 font-display text-2xl">Request sent</p>
        <p className="mt-2 text-sm leading-relaxed text-ivory-100/70">
          We&apos;ve noted {sentPlots.join(', ')} for you. Our team will call to confirm availability and fix a site
          visit.
        </p>
        <button
          type="button"
          onClick={() => setState('idle')}
          className="mt-6 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-gold-400"
        >
          Pick more plots
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} onFocusCapture={prefetchLeads} noValidate className={shell}>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      <p className="text-[11px] font-medium tracking-[0.18em] text-gold-300">YOUR SELECTION</p>
      <p className="mt-1 font-display text-2xl">
        {chosen.length ? `${chosen.length} plot${chosen.length > 1 ? 's' : ''} picked` : 'Pick a plot'}
      </p>

      {chosen.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-ivory-100/60">
          Tap any cream-coloured plot in the 3D view or the chart. You can pick up to {MAX_PLOTS}.
        </p>
      ) : (
        <ul className="mt-5 space-y-2.5">
          <AnimatePresence initial={false}>
            {chosen.map((p) => (
              <motion.li
                key={p.no}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-start gap-3 rounded-2xl border border-gold-400/25 bg-gold-500/[0.08] p-3.5"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-500 font-display text-lg text-navy-950">
                  {plotLabel(p)}
                </span>
                <div className="min-w-0 flex-1 text-xs leading-relaxed text-ivory-100/75">
                  <p className="text-sm font-semibold text-ivory-100">{p.size}</p>
                  <p>
                    ≈ {fmt(sqft(p.areaSqm))} sq ft · {cents(p.areaSqm).toFixed(2)} cents
                  </p>
                  <p className="text-gold-300/90">{facingText(p)}</p>
                  {vastuHomeHref(layout.projectId, p.no) && (
                    <Link href={vastuHomeHref(layout.projectId, p.no)!} className="mt-1 inline-block font-semibold text-ivory-100 underline decoration-gold-400/60 underline-offset-2 hover:text-gold-300">
                      See a vastu home design →
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(p.no)}
                  aria-label={`Remove ${unitName(p)}`}
                  className="rounded-full p-1 text-ivory-100/50 transition-colors hover:bg-white/10 hover:text-ivory-100"
                >
                  <X size={15} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {chosen.length > 1 && (
        <p className="mt-3 text-right text-xs text-ivory-100/60">Total ≈ {fmt(sqft(totalSqm))} sq ft</p>
      )}

      <div className="mt-6 space-y-3">
        <div>
          <label htmlFor="pb-name" className="mb-1.5 block text-xs font-medium text-ivory-100/70">
            Full name
          </label>
          <input
            id="pb-name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-white/10 bg-navy-950/50 px-4 py-3 text-sm text-ivory-100 placeholder:text-ivory-100/35 focus:border-gold-400/60 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="pb-mobile" className="mb-1.5 block text-xs font-medium text-ivory-100/70">
            Mobile number
          </label>
          <input
            id="pb-mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="+91 00000 00000"
            className="w-full rounded-xl border border-white/10 bg-navy-950/50 px-4 py-3 text-sm text-ivory-100 placeholder:text-ivory-100/35 focus:border-gold-400/60 focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
      {state === 'error' && (
        <p className="mt-3 text-sm text-red-300">Something went wrong. Please try again, or call us directly.</p>
      )}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-gold-300 to-gold-600 py-3.5 text-sm font-semibold text-navy-950 shadow-[0_14px_30px_-14px_rgba(249,197,31,0.9)] transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-70"
      >
        {state === 'sending' ? <Loader2 size={16} className="animate-spin" /> : null}
        {state === 'sending' ? 'Sending…' : 'Request booking'}
      </button>
      <p className="mt-3 flex gap-2 text-[11px] leading-relaxed text-ivory-100/45">
        <Lock size={12} className="mt-0.5 shrink-0" />
        No payment now. Our team calls you to confirm the plot and arrange a site visit.
      </p>
    </form>
  );
}
