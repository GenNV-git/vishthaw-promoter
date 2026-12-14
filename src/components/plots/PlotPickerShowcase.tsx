'use client';

import { isPlot, plotLabel } from '@/lib/layouts/types';
import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Box, Check, Pointer } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { MaskedText, FadeIn } from '@/components/motion/MaskedText';
import { MOTION_GLOBAL } from '@/components/motion/motion-tokens';
import { cents, sqft, statusOf, type PlotStatus, type SiteLayout } from '@/lib/layouts';
import { PlanChart } from './PlanChart';
import { cn } from '@/lib/utils/cn';

const PlotScene = dynamic(() => import('./PlotScene'), { ssr: false });

/* ------------------------------------------------------------------
   PLOT-3D-SHOWCASE - the homepage preview of the 3D plot picker.
   A hands-off camera drifts over the real layout while a short demo
   loops: explore -> tap a plot -> request booking. Everything in the
   stage links through to the full picker.
   ------------------------------------------------------------------ */

const PHASES = [
  { key: 'explore', ms: 3200 },
  { key: 'tap', ms: 1400 },
  { key: 'selected', ms: 2800 },
  { key: 'booked', ms: 2400 },
] as const;
type PhaseKey = (typeof PHASES)[number]['key'];
const STEP_OF: Record<PhaseKey, number> = { explore: 0, tap: 1, selected: 1, booked: 2 };
const STEP_MS = [PHASES[0].ms, PHASES[1].ms + PHASES[2].ms, PHASES[3].ms];

/** Plots the demo visits, in order (only the ones still available are used). */
const DEMO_ORDER = [32, 60, 4, 43, 25, 64, 53, 1]; // unsold plots spread round the layout (Dec 2026 list)

const STEPS = [
  { t: 'Explore the layout in 3D', d: 'Turn around the real site plan: every road, plot and the entrance, to scale.' },
  { t: 'Tap the plot you like', d: 'See its size, area in sq ft and cents, which way it faces, and if it is still open.' },
  { t: 'Request a booking', d: 'Leave your name and mobile number and our team will get in touch.' },
];

export function PlotPickerShowcase({
  projectId,
  layout,
  plotStatus,
}: {
  projectId: string;
  layout: SiteLayout;
  plotStatus?: Record<string, PlotStatus>;
}) {
  // read after mount so the server and first client render agree
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && !!prefersReduced;
  const href = `/projects/${projectId}/plots`;

  const status = useMemo(() => {
    const out: Record<number, PlotStatus> = {};
    layout.plots.forEach((p) => (out[p.no] = statusOf(plotStatus, p.no, layout)));
    return out;
  }, [layout, plotStatus]);
  const counts = useMemo(() => {
    const c = { available: 0, reserved: 0, sold: 0 };
    layout.plots.filter(isPlot).forEach((p) => (c[status[p.no]] += 1));
    return c;
  }, [status, layout]);
  const demo = useMemo(() => {
    const open = DEMO_ORDER.filter((n) => status[n] === 'available' && layout.plots.some((p) => p.no === n));
    if (open.length) return open;
    return layout.plots.filter((p) => isPlot(p) && status[p.no] === 'available').map((p) => p.no).slice(0, 6);
  }, [status, layout]);
  const sizes = useMemo(() => layout.plots.filter(isPlot).map((p) => sqft(p.areaSqm)), [layout]);

  /* ---------- mounting, visibility, device ---------- */
  const stageRef = useRef<HTMLAnchorElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const compassRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [compact, setCompact] = useState(true);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    try {
      const c = document.createElement('canvas');
      setWebgl(!!(c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      setWebgl(false);
    }
    const mq = window.matchMedia('(max-width: 1023px)');
    const onMq = () => setCompact(mq.matches);
    onMq();
    mq.addEventListener('change', onMq);
    const nearIo = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' });
    const visIo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.08 });
    nearIo.observe(el);
    visIo.observe(el);
    return () => {
      mq.removeEventListener('change', onMq);
      nearIo.disconnect();
      visIo.disconnect();
    };
  }, []);

  /* ---------- the demo loop ---------- */
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState(0);
  const looping = !reduce && demo.length > 0 && visible && ready;

  useEffect(() => {
    if (!looping) return;
    const id = window.setTimeout(() => {
      if (phase === PHASES.length - 1) {
        setPhase(0);
        setCycle((c) => c + 1);
      } else setPhase((p) => p + 1);
    }, PHASES[phase].ms);
    return () => window.clearTimeout(id);
  }, [looping, phase, cycle]);

  // Reduced motion: hold one plot selected instead of looping.
  const phaseKey: PhaseKey = demo.length === 0 ? 'explore' : reduce ? 'selected' : PHASES[phase].key;
  const plotNo = demo.length ? demo[cycle % demo.length] : null;
  const plot = plotNo != null ? layout.plots.find((p) => p.no === plotNo) ?? null : null;
  const step = STEP_OF[phaseKey];
  const engaged = phaseKey !== 'explore' && plot != null;
  const picked = (phaseKey === 'selected' || phaseKey === 'booked') && plot != null;

  return (
    <section
      id="PLOT-3D-SHOWCASE"
      aria-labelledby="plot-3d-title"
      className="relative isolate overflow-hidden bg-navy-950 pb-20 pt-20 md:pb-28 md:pt-28 lg:min-h-[860px] lg:pb-24 lg:pt-24"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />

      {/* ---------------------------- intro ---------------------------- */}
      <Container className="relative z-10 lg:pointer-events-none">
        <div className="max-w-[480px] lg:pointer-events-auto">
          <FadeIn
            as="div"
            delay={0}
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-gold-300 backdrop-blur"
          >
            <Box size={13} aria-hidden /> NEW · 3D PLOT PICKER
          </FadeIn>
          <div id="plot-3d-title">
            <MaskedText
              text="See every plot. Pick yours in 3D."
              accentFrom={3}
              accentClassName="font-normal italic text-gold-300"
              className="h-section mt-5 text-ivory-100"
            />
          </div>
          <FadeIn className="t-lead mt-5 text-ivory-100/70" delay={0.3}>
            Like choosing a seat at the cinema: walk around the real {layout.projectName} layout, see which plots are
            still open, and tap the one you want.
          </FadeIn>
        </div>
      </Container>

      {/* ---------------------------- stage ---------------------------- */}
      <Link
        ref={stageRef}
        href={href}
        aria-label={`Open the 3D plot picker for ${layout.projectName}`}
        className={cn(
          'group relative mx-4 mt-10 block h-[460px] overflow-hidden rounded-[26px] border border-ivory-100/10 bg-[radial-gradient(120%_90%_at_60%_40%,#12305a_0%,#0d2844_45%,#060f1f_100%)] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] sm:mx-6 sm:h-[540px]',
          'lg:absolute lg:inset-0 lg:m-0 lg:h-auto lg:rounded-none lg:border-0 lg:shadow-none'
        )}
      >
        {/* placeholder while the 3D loads, and the fallback without WebGL */}
        <StagePlaceholder hidden={ready && webgl} layout={layout} />

        {near && webgl && (
          <div className={cn('absolute inset-0 transition-opacity duration-[1200ms] ease-premium', ready ? 'opacity-100' : 'opacity-0')}>
            <PlotScene
              mode="showcase"
              layout={layout}
              status={status}
              selected={picked && plot ? [plot.no] : []}
              highlight={phaseKey === 'tap' && plot ? plot.no : null}
              focus={engaged && plot ? plot.no : null}
              trackRef={trackRef}
              compassRef={compassRef}
              compact={compact}
              viewShift={compact ? 0 : 0.2}
              focusLift={compact ? 0.17 : 0}
              lite={compact}
              paused={!visible}
              motion={!reduce}
              onReady={() => setReady(true)}
            />
          </div>
        )}

        {/* scan line that sweeps once as the model appears */}
        {ready && !reduce && (
          <span
            aria-hidden
            className="plot-scan pointer-events-none absolute inset-x-0 top-0 z-[5] h-24 bg-gradient-to-b from-transparent via-gold-300/[0.14] to-transparent"
          />
        )}

        {/* readability veils */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy-950/80 to-transparent lg:h-40 lg:from-navy-950" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-navy-950/90 to-transparent lg:from-navy-950" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[72%] bg-[linear-gradient(90deg,rgb(var(--navy-950))_0%,rgb(var(--navy-950)/0.94)_38%,rgb(var(--navy-950)/0.55)_58%,transparent_100%)] lg:block"
        />

        {/* HUD: corner brackets (phones/tablets), live chip, compass */}
        <span aria-hidden className="hud-corner left-3 top-3 border-l border-t lg:hidden" />
        <span aria-hidden className="hud-corner right-3 top-3 border-r border-t lg:hidden" />
        <span aria-hidden className="hud-corner bottom-3 left-3 border-b border-l lg:hidden" />
        <span aria-hidden className="hud-corner bottom-3 right-3 border-b border-r lg:hidden" />

        <div aria-hidden className="absolute left-5 top-5 z-10 flex items-center gap-2 rounded-full border border-ivory-100/15 bg-navy-950/55 px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.16em] text-ivory-100/85 backdrop-blur-md lg:left-auto lg:right-10 lg:top-10">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          LIVE 3D · {layout.projectName.toUpperCase()}
        </div>

        <div aria-hidden className="absolute right-5 top-5 z-10 flex items-center gap-3 lg:right-10 lg:top-[88px]">
          <span className="hidden text-right text-[10.5px] font-medium leading-tight tracking-[0.14em] text-ivory-100/50 lg:block">
            {layout.plots.filter(isPlot).length} PLOTS
            <br />
            <span className="text-emerald-300/80">{counts.available} OPEN NOW</span>
          </span>
          <div className="relative grid h-11 w-11 place-items-center rounded-full border border-ivory-100/15 bg-navy-950/55 backdrop-blur-md">
            <div ref={compassRef} className="absolute inset-0 grid place-items-center will-change-transform">
              <span className="absolute top-1 text-[9px] font-bold text-gold-300">N</span>
              <span className="h-4 w-[3px] -translate-y-1 rounded-lg bg-gradient-to-b from-gold-300 to-transparent" />
            </div>
          </div>
        </div>

        {/* tag that follows the demo plot */}
        <div ref={trackRef} aria-hidden className="pointer-events-none absolute left-0 top-0 z-10" style={{ visibility: 'hidden' }}>
          <AnimatePresence>
            {phaseKey === 'tap' && plot && (
              <motion.div key={`tap-${cycle}`} className="absolute left-0 top-0" exit={{ opacity: 0, transition: { duration: 0.2 } }}>
                <motion.span
                  className="absolute -left-7 -top-7 h-14 w-14 rounded-full border-2 border-gold-300"
                  initial={{ scale: 0.2, opacity: 0 }}
                  animate={{ scale: [0.2, 1.6], opacity: [0, 0.9, 0] }}
                  transition={{ duration: 0.9, delay: 0.75, ease: 'easeOut' }}
                />
                <motion.span
                  className="absolute -left-[11px] -top-[3px] text-ivory-100 drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]"
                  initial={{ x: 80, y: 90, opacity: 0 }}
                  animate={{ x: 0, y: 0, opacity: 1, scale: [1, 1, 0.86, 1] }}
                  transition={{ duration: 0.75, ease: MOTION_GLOBAL.ease, scale: { duration: 1.2, times: [0, 0.6, 0.72, 0.9] } }}
                >
                  <Pointer size={34} strokeWidth={1.6} fill="rgba(13,40,68,0.85)" />
                </motion.span>
              </motion.div>
            )}
            {picked && plot && (
              <motion.div key={`tag-${cycle}`} className="absolute left-0 top-0" exit={{ opacity: 0, y: -6, transition: { duration: 0.25 } }}>
                <span className="absolute -left-[7px] -top-[7px] h-[14px] w-[14px] rounded-full bg-gold-300 shadow-[0_0_18px_rgba(249,197,31,0.9)]" />
                <span className="absolute -left-4 -top-4 h-8 w-8 animate-ping rounded-full border border-gold-300/70" />
                <motion.span
                  className="absolute -top-[58px] left-[-0.5px] h-[58px] w-px origin-bottom bg-gradient-to-t from-gold-300 to-gold-300/0"
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.45, ease: MOTION_GLOBAL.ease }}
                />
                <motion.div
                  className="absolute -top-[58px] left-0 -translate-x-1/2 -translate-y-full"
                  initial={{ opacity: 0, y: 10, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.25, ease: MOTION_GLOBAL.ease }}
                >
                  <div className="relative whitespace-nowrap rounded-xl border border-gold-300/60 bg-ivory-100 px-3.5 py-2 text-navy-900 shadow-[0_18px_30px_-12px_rgba(0,0,0,0.7)]">
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-600">{plot.kind === 'shop' ? 'SHOP SITE' : 'PLOT'}</p>
                    <p className="font-display text-[22px] leading-none">{plotLabel(plot)}</p>
                    <p className="mt-1 text-[11.5px] text-charcoal-700">
                      {sqft(plot.areaSqm).toLocaleString('en-IN')} sq ft · {plot.facing[0]}
                    </p>
                    <AnimatePresence>
                      {phaseKey === 'booked' && (
                        <motion.span
                          className="absolute -right-2.5 -top-2.5 grid h-6 w-6 place-items-center rounded-full bg-navy-900 text-gold-300 ring-2 ring-ivory-100"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                        >
                          <Check size={14} strokeWidth={3} />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* plot card */}
        <DetailCard
          className="absolute inset-x-3 bottom-3 z-10 sm:inset-x-auto sm:left-1/2 sm:w-[420px] sm:-translate-x-1/2 lg:bottom-14 lg:left-auto lg:right-10 lg:w-[340px] lg:translate-x-0"
          phaseKey={phaseKey}
          plot={picked ? plot : null}
          counts={counts}
          cycle={cycle}
        />

        {/* hover hint (desktop) */}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-10 left-[62%] z-10 hidden -translate-x-1/2 translate-y-2 items-center gap-2 rounded-full bg-gold-300 px-4 py-2 text-xs font-semibold text-navy-950 opacity-0 shadow-[0_14px_30px_-12px_rgba(249,197,31,0.8)] transition-all duration-500 ease-premium group-hover:translate-y-0 group-hover:opacity-100 lg:inline-flex"
        >
          Open the full 3D picker <ArrowUpRight size={14} />
        </span>
      </Link>

      {/* ------------------------- steps + CTA ------------------------- */}
      <Container className="relative z-10 lg:pointer-events-none">
        <div className="mt-8 max-w-[480px] lg:mt-9 lg:pointer-events-auto">
          <ol className="min-h-[226px] space-y-1 lg:min-h-[206px]">
            {STEPS.map((s, i) => {
              const state = i < step ? 'done' : i === step ? 'active' : 'next';
              return (
                <li key={s.t} className="relative py-3.5">
                  <div className="flex items-baseline gap-4">
                    <span className={cn('font-display text-sm transition-colors duration-500', state === 'next' ? 'text-ivory-100/30' : 'text-gold-300')}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn('font-semibold transition-colors duration-500', state === 'active' ? 'text-ivory-100' : 'text-ivory-100/55')}>
                        {s.t}
                      </p>
                      <AnimatePresence initial={false}>
                        {state === 'active' && (
                          <motion.p
                            className="overflow-hidden text-sm leading-relaxed text-ivory-100/65"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.5, ease: MOTION_GLOBAL.ease }}
                          >
                            <span className="block pt-1">{s.d}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                  <span aria-hidden className="absolute bottom-0 left-9 right-0 h-px overflow-hidden bg-ivory-100/10">
                    {state === 'done' && <span className="absolute inset-0 bg-gold-500/50" />}
                    {state === 'active' && (
                      <motion.span
                        key={`${cycle}-${i}`}
                        className="absolute inset-0 origin-left bg-gradient-to-r from-gold-500 to-gold-300"
                        initial={{ scaleX: looping ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: looping ? STEP_MS[i] / 1000 : 0, ease: 'linear' }}
                      />
                    )}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href={href}
              className="group/cta inline-flex items-center gap-2 rounded bg-gradient-to-b from-gold-400 to-gold-600 px-7 py-3.5 text-sm font-semibold tracking-wide text-navy-950 shadow-[0_12px_24px_-10px_rgba(249,197,31,0.55)] transition-transform duration-300 ease-premium hover:-translate-y-0.5"
            >
              Open the 3D plot picker
              <ArrowUpRight size={16} className="transition-transform duration-300 group-hover/cta:rotate-45" />
            </Link>
            <Link href={`/projects/${projectId}`} className="text-sm font-medium text-ivory-100/70 underline-offset-4 transition-colors hover:text-gold-300 hover:underline">
              About {layout.projectName}
            </Link>
          </div>

          <dl className="mt-9 grid grid-cols-3 lg:hidden divide-x divide-ivory-100/10 border-y border-ivory-100/10 py-3.5 text-center lg:text-left">
            {[
              { k: 'Plots', v: String(layout.plots.filter(isPlot).length) },
              { k: 'Open now', v: String(counts.available) },
              { k: 'Sizes, sq ft', v: `${Math.min(...sizes).toLocaleString('en-IN')}–${Math.max(...sizes).toLocaleString('en-IN')}` },
            ].map((x) => (
              <div key={x.k} className="px-2 lg:px-5 lg:first:pl-0">
                <dt className="text-[11px] tracking-[0.12em] text-ivory-100/45">{x.k.toUpperCase()}</dt>
                <dd className="mt-1 font-display text-lg text-ivory-100 sm:text-xl">{x.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-ivory-100/40 lg:mt-8 lg:max-w-[400px]">
            Drawn to scale from the {layout.source}. Availability is updated by our team.
          </p>
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------ pieces ------------------------------ */

function DetailCard({
  className,
  phaseKey,
  plot,
  counts,
  cycle,
}: {
  className?: string;
  phaseKey: PhaseKey;
  plot: SiteLayout['plots'][number] | null;
  counts: Record<PlotStatus, number>;
  cycle: number;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        'overflow-hidden rounded-2xl border border-ivory-100/15 bg-navy-950/60 p-3.5 text-ivory-100 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-5',
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {plot ? (
          <motion.div
            key={`plot-${cycle}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: MOTION_GLOBAL.ease }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-300">SELECTED PLOT</p>
                <p className="mt-0.5 font-display text-[26px] leading-none sm:text-4xl">No. {plot.no}</p>
              </div>
              <span className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available
              </span>
            </div>
            <dl className="mt-2.5 grid grid-cols-3 gap-2 text-[11.5px] sm:mt-4 sm:text-[12px]">
              <div>
                <dt className="text-ivory-100/45">Size</dt>
                <dd className="mt-0.5 font-medium leading-snug">{plot.size}</dd>
              </div>
              <div>
                <dt className="text-ivory-100/45">Area</dt>
                <dd className="mt-0.5 font-medium leading-snug">
                  {sqft(plot.areaSqm).toLocaleString('en-IN')} sq ft
                  <span className="hidden text-ivory-100/55 sm:block">{cents(plot.areaSqm).toFixed(2)} cents</span>
                </dd>
              </div>
              <div>
                <dt className="text-ivory-100/45">Facing</dt>
                <dd className="mt-0.5 font-medium leading-snug">{plot.facing.join(' & ')}</dd>
              </div>
            </dl>
            <div className="relative mt-2.5 h-9 overflow-hidden rounded-lg sm:mt-4 sm:h-10">
              <AnimatePresence mode="wait" initial={false}>
                {phaseKey === 'booked' ? (
                  <motion.span
                    key="sent"
                    className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg border border-gold-400/50 bg-navy-900 text-sm font-semibold text-gold-300"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.45, ease: MOTION_GLOBAL.ease }}
                  >
                    <Check size={16} strokeWidth={2.6} /> Booking request sent
                  </motion.span>
                ) : (
                  <motion.span
                    key="ask"
                    className="btn-sheen absolute inset-0 flex items-center justify-center rounded-lg bg-gradient-to-b from-gold-300 to-gold-600 text-sm font-semibold text-navy-950"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.45, ease: MOTION_GLOBAL.ease }}
                  >
                    Request booking
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: MOTION_GLOBAL.ease }}
          >
            <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-300">{phaseKey === 'tap' ? 'PICKING A PLOT' : 'PLOT AVAILABILITY'}</p>
            <p className="mt-1 font-display text-xl leading-snug sm:text-2xl">Tap any plot to see its details</p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-ivory-100/70 sm:mt-4">
              {(
                [
                  ['available', 'Available', 'bg-[#eaf2f9]'],
                  ['reserved', 'Reserved', 'bg-[#5f6f86]'],
                  ['sold', 'Booked', 'bg-[#3a4559]'],
                ] as const
              ).map(([k, label, sw]) => (
                <li key={k} className="flex items-center gap-1.5">
                  <span className={cn('h-2.5 w-2.5 rounded-[3px] ring-1 ring-ivory-100/20', sw)} />
                  {label}
                  <span className="text-ivory-100/40">{counts[k]}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Drawn while the 3D scene loads (and kept if the browser has no WebGL). */
function StagePlaceholder({ hidden, layout }: { hidden: boolean; layout: SiteLayout }) {
  const cols = layout.chart ? [layout.chart.left, layout.chart.right] : [];
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-700 lg:pl-[30%]',
        hidden ? 'opacity-0' : 'opacity-100'
      )}
    >
      {!layout.chart && (
        <div className="w-[min(520px,80vw)] [transform:perspective(900px)_rotateX(48deg)_rotateZ(-28deg)]">
          <PlanChart layout={layout} theme="ghost" />
        </div>
      )}
      <div className="flex gap-4 [transform:perspective(900px)_rotateX(48deg)_rotateZ(-28deg)] empty:hidden">
        {cols.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-1.5">
            {col.map((row, ri) => (
              <div key={ri} className="flex gap-1.5">
                {row.map((n) => (
                  <span
                    key={n}
                    className={cn('h-4 animate-pulse rounded-[3px] bg-ivory-100/15', row.length > 1 ? 'w-[34px]' : 'w-[74px]')}
                    style={{ animationDelay: `${(ri * 70) % 1400}ms` }}
                  />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
