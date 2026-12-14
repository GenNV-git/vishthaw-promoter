'use client';

import { useEffect, useState } from 'react';
import Image from '@/components/ui/Img';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Banknote,
  Bus,
  Building2,
  ExternalLink,
  Factory,
  Fuel,
  GraduationCap,
  Landmark,
  MapPin,
  Navigation,
  Plane,
  Plus,
  School,
  Store,
  TrainFront,
  View,
  X,
  ZoomIn,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { MOTION_GLOBAL } from '@/components/motion/motion-tokens';
import type { NearbyKind, ProjectLocation } from '@/lib/layouts/locations';
import { DistanceFinder } from './DistanceFinder';
import { cn } from '@/lib/utils/cn';

const ICON: Record<NearbyKind, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  rail: TrainFront,
  bus: Bus,
  school: School,
  college: GraduationCap,
  hospital: Plus,
  town: Store,
  bank: Banknote,
  fuel: Fuel,
  landmark: Landmark,
  industry: Factory,
  airport: Plane,
};

/**
 * LOCATION-BOARD - the project's board, laid out like a printed site board:
 * logo and serif title band; the location map and master layout on the left
 * (switch with tabs, tap to enlarge); "How far is it from you?" and the
 * location advantages with drive times on the right.
 */
export function LocationBoard({
  name,
  location,
  projectId,
  phone,
}: {
  name: string;
  location: ProjectLocation;
  /** Firestore id of the project (for enquiries) */
  projectId?: string;
  /** first phone from Site Settings (WhatsApp video tour) */
  phone?: string;
}) {
  const reduce = useReducedMotion();
  const views = location.views?.length
    ? location.views
    : [{ key: 'location', label: 'Location map', image: location.mapImage, size: location.mapImageSize, alt: `Location map of ${name} (not to scale)` }];
  const [active, setActive] = useState(views[0].key);
  const view = views.find((v) => v.key === active) ?? views[0];
  const [zoom, setZoom] = useState(false);
  const short = name.replace(/^Vishthaw\s+/i, '');
  const coords = `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`;
  const nearest = location.groups
    .flatMap((g) => g.places.map((p) => ({ ...p, kind: g.kind })))
    .filter((p) => location.highlights.includes(p.name))
    .sort((a, b) => location.highlights.indexOf(a.name) - location.highlights.indexOf(b.name));
  const showKm = location.groups.some((g) => g.places.some((p) => typeof p.km === 'number'));

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [zoom]);
  const rise = (delay = 0) => ({
    initial: { opacity: 0, y: reduce ? 0 : 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: { duration: 0.8, delay, ease: MOTION_GLOBAL.ease },
  });

  return (
    <section id="location-board" aria-labelledby="location-board-title" className="scroll-mt-24 bg-white pb-4 pt-12 md:pt-16">
      <Container>
        <div className="relative overflow-clip rounded-[28px] border border-gold-500/30 bg-[#fdfbf6] shadow-[0_40px_90px_-50px_rgba(13,40,68,0.5)]">
          {/* paper */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_20%_0%,rgba(255,255,255,0.95),transparent_70%),radial-gradient(60%_60%_at_100%_100%,rgba(249,197,31,0.08),transparent_70%)]"
          />

          {/* ---------------------------- title band ---------------------------- */}
          <header className="relative grid items-center gap-6 px-6 pt-9 sm:px-10 lg:grid-cols-[1fr_auto_1fr] lg:gap-8 lg:pt-10">
            <div className="hidden items-center gap-7 lg:flex">
              {location.logo ? (
                <Image src={location.logo.src} alt={name} width={location.logo.w} height={location.logo.h} sizes="240px" unoptimized={location.logo.src.endsWith('.svg')} className="h-auto w-[210px] xl:w-[240px]" />
              ) : (
                <Image src="/brand/vishthaw-logo.png" alt="Vishthaw Promoters" width={400} height={87} sizes="160px" className="h-auto w-[160px]" />
              )}
              <span aria-hidden className="h-24 w-px bg-gradient-to-b from-transparent via-gold-500/60 to-transparent" />
            </div>

            <motion.div {...rise(0)} className="text-center">
              <p className="bg-gradient-to-b from-gold-400 via-gold-500 to-gold-700 bg-clip-text font-serif text-[clamp(22px,2.4vw,34px)] font-semibold italic leading-none text-transparent">
                Vishthaw
              </p>
              <h2
                id="location-board-title"
                className="relative mt-2 inline-block font-serif text-[clamp(34px,5vw,68px)] font-semibold uppercase leading-[0.95] tracking-[-0.01em] text-navy-900"
              >
                {short}
                <Sprout />
              </h2>
              <p className="mt-4 text-[11px] font-medium tracking-[0.42em] text-navy-900/80 sm:text-[13px] sm:tracking-[0.5em]">PREMIUM VILLA PLOTS</p>
            </motion.div>

            <div className="hidden justify-end lg:flex">
              <p className="whitespace-nowrap border-b border-gold-500/50 pb-3 text-[12px] font-medium tracking-[0.3em] text-gold-700 xl:text-[13px] xl:tracking-[0.36em]">
                LIVE&nbsp;&nbsp;|&nbsp;&nbsp;INVEST&nbsp;&nbsp;|&nbsp;&nbsp;GROW
              </p>
            </div>
          </header>

          {/* ------------------------------- body ------------------------------- */}
          <div className="relative grid gap-10 px-4 pb-8 pt-8 sm:px-8 lg:grid-cols-[1.55fr_1fr] lg:gap-10 lg:px-10 lg:pb-10">
            {/* map / layout */}
            <figure className="min-w-0 lg:sticky lg:top-28 lg:self-start">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-4 px-2 sm:px-0">
                <div>
                  <h3 className="font-serif text-[26px] uppercase leading-none text-navy-900 sm:text-[30px]">{view.label}</h3>
                  <p className="mt-2 flex items-start gap-2 text-[13px] font-semibold text-navy-900">
                    <MapPin size={17} className="mt-0.5 shrink-0 fill-gold-500 text-gold-700" />
                    <span>
                      {location.place}
                      <span className="block font-medium text-navy-900/60">
                        GPS {coords}
                        {location.plusCode && <> · Plus code {location.plusCode}</>}
                      </span>
                    </span>
                  </p>
                </div>
                {views.length > 1 && (
                  <div role="tablist" aria-label="Choose a plan" className="inline-flex rounded-xl bg-white p-1 ring-1 ring-navy-900/10">
                    {views.map((v) => (
                      <button
                        key={v.key}
                        type="button"
                        role="tab"
                        aria-selected={v.key === view.key}
                        onClick={() => setActive(v.key)}
                        className={cn(
                          'rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all duration-300',
                          v.key === view.key ? 'bg-navy-900 text-white shadow-[0_8px_18px_-10px_rgba(13,40,68,0.8)]' : 'text-navy-900 hover:bg-sand-100'
                        )}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-white p-2 shadow-[0_24px_50px_-34px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/10 sm:p-3">
                <AnimatePresence mode="wait">
                  <motion.button
                    key={view.key}
                    type="button"
                    onClick={() => setZoom(true)}
                    className="group relative block w-full cursor-zoom-in"
                    aria-label={`Enlarge the ${view.label.toLowerCase()}`}
                    initial={{ opacity: 0, clipPath: reduce ? 'inset(0 0 0 0)' : 'inset(0 0 0 8%)' }}
                    animate={{ opacity: 1, clipPath: 'inset(0 0 0 0)' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: MOTION_GLOBAL.ease }}
                  >
                    <Image
                      src={view.image}
                      alt={view.alt}
                      width={view.size.w}
                      height={view.size.h}
                      sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw"
                      className="h-auto w-full rounded-xl"
                    />
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-navy-900/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                      <ZoomIn size={13} /> Enlarge
                    </span>
                  </motion.button>
                </AnimatePresence>
              </div>

              <figcaption className="mt-4 flex flex-wrap items-center gap-3 px-2 sm:px-0">
                <a
                  href={location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                >
                  <MapPin size={16} className="text-gold-400" /> Open in Google Maps <ExternalLink size={14} className="opacity-70" />
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${location.lat}%2C${location.lng}&travelmode=driving`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-navy-900/20 px-5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:border-gold-500"
                >
                  <Navigation size={16} /> Get directions
                </a>
                {location.streetViewUrl && (
                  <a
                    href={location.streetViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-navy-900/20 px-5 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:border-gold-500"
                  >
                    <View size={16} /> Street View
                  </a>
                )}
                {location.qrImage && (
                  <a href={location.mapsUrl} target="_blank" rel="noopener noreferrer" className="ml-auto hidden items-center gap-3 sm:inline-flex" aria-label={`Open ${name} in Google Maps`}>
                    <span className="text-right text-[11px] font-medium leading-tight text-navy-900">
                      Scan for
                      <br />
                      Google Maps
                    </span>
                    <span className="block w-[64px] rounded-md border-2 border-gold-500/70 bg-white p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={location.qrImage} alt="" className="block h-auto w-full" />
                    </span>
                  </a>
                )}
              </figcaption>

              {nearest.length > 0 && (
                <ul className="mt-6 grid gap-3 px-2 sm:grid-cols-3 sm:px-0">
                  {nearest.map((p, i) => {
                    const Icon = ICON[p.kind] ?? Building2;
                    return (
                      <motion.li
                        key={p.name}
                        {...rise(0.1 + i * 0.08)}
                        className="flex items-center gap-3 rounded-2xl border border-gold-500/25 bg-white/80 px-4 py-3.5 shadow-[0_12px_24px_-18px_rgba(13,40,68,0.4)]"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-400 to-gold-700 text-white">
                          <Icon size={18} strokeWidth={p.kind === 'hospital' ? 3 : 1.9} />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-serif text-2xl leading-none text-navy-900">
                            {p.min}
                            <span className="ml-1 font-body text-sm text-charcoal-500">min</span>
                          </span>
                          <span className="mt-1 block text-[12px] leading-snug text-charcoal-700">{p.name}</span>
                        </span>
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </figure>

            {/* advantages */}
            <div className="min-w-0 px-2 sm:px-0">
              <motion.div {...rise(0)} className="mb-10">
                <DistanceFinder layoutId={location.projectId} projectId={projectId} projectName={short} dest={{ lat: location.lat, lng: location.lng }} phone={phone} />
              </motion.div>

              <motion.h3 {...rise(0.05)} className="font-serif text-[clamp(30px,3vw,44px)] uppercase leading-[0.95] text-navy-900">
                Location
                <br />
                advantages
              </motion.h3>

              <ol className="relative mt-8 space-y-6 md:grid md:grid-cols-2 md:gap-x-10 md:gap-y-7 md:space-y-0 lg:block lg:space-y-6">
                <motion.span
                  aria-hidden
                  className="absolute bottom-5 left-[22px] top-5 hidden w-px origin-top bg-gradient-to-b from-gold-500/70 via-gold-500/40 to-gold-500/10 lg:block"
                  initial={{ scaleY: reduce ? 1 : 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 1.8, ease: MOTION_GLOBAL.ease }}
                />
                {location.groups.map((g, gi) => {
                  const Icon = ICON[g.kind] ?? Building2;
                  return (
                    <motion.li
                      key={g.title}
                      className="relative grid grid-cols-[40px_1fr] items-center gap-x-3 sm:grid-cols-[44px_1fr] sm:items-start sm:gap-x-4"
                      initial="hidden"
                      whileInView="show"
                      viewport={{ once: true, amount: 0.4 }}
                    >
                      <motion.span
                        className="relative z-10 grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-gold-400 via-gold-500 to-gold-700 text-white shadow-[0_10px_20px_-10px_rgba(249,197,31,0.9)] ring-4 ring-[#fdfbf6] sm:h-11 sm:w-11"
                        variants={{
                          hidden: { opacity: 0, scale: reduce ? 1 : 0.6 },
                          show: { opacity: 1, scale: 1, transition: { duration: 0.5, delay: gi * 0.04, ease: MOTION_GLOBAL.ease } },
                        }}
                      >
                        <Icon size={g.kind === 'hospital' ? 24 : 20} strokeWidth={g.kind === 'hospital' ? 3 : 1.8} />
                      </motion.span>
                      <motion.div
                        className="contents sm:block"
                        variants={{
                          hidden: { opacity: 0, x: reduce ? 0 : 14 },
                          show: { opacity: 1, x: 0, transition: { duration: 0.6, delay: 0.08 + gi * 0.04, ease: MOTION_GLOBAL.ease } },
                        }}
                      >
                        <p className="text-[14px] font-bold uppercase tracking-[0.03em] text-navy-900 sm:pt-0.5">{g.title}</p>
                        <ul className="col-span-2 mt-2 space-y-0.5 sm:col-span-1 sm:mt-1">
                          {g.places.map((pl) => (
                            <li
                              key={pl.name}
                              className={cn(
                                '-mx-1 grid items-baseline gap-x-2 rounded px-1 py-[1px] text-[13px] leading-snug text-charcoal-700 transition-colors hover:bg-gold-500/10 lg:text-[12.5px]',
                                showKm ? 'grid-cols-[1fr_auto_auto_auto]' : 'grid-cols-[1fr_auto]'
                              )}
                            >
                              <span className="min-w-0">{pl.name}</span>
                              {showKm && (
                                <>
                                  <span className="w-[60px] whitespace-nowrap text-right tabular-nums text-navy-900">{typeof pl.km === 'number' ? `${pl.km.toFixed(1)} km` : ''}</span>
                                  <span aria-hidden className="text-gold-500">|</span>
                                </>
                              )}
                              <span className="whitespace-nowrap text-right font-semibold tabular-nums text-navy-900">{pl.time ?? `${pl.min} min`}</span>
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    </motion.li>
                  );
                })}
              </ol>

              {location.connections && location.connections.length > 0 && (
                <div className="mt-9">
                  <p className="text-[14px] font-bold uppercase tracking-[0.03em] text-navy-900">Easy connections</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {location.connections.map((c) => (
                      <li key={c} className="rounded-full border border-gold-500/40 bg-white px-3 py-1.5 text-xs font-medium text-navy-900">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-8 border-t border-navy-900/10 pt-4 text-xs leading-relaxed text-charcoal-500">{location.footnote}</p>
            </div>
          </div>
        </div>
      </Container>

      {/* enlarged plan: scroll / pinch to look closer */}
      <AnimatePresence>
        {zoom && (
          <motion.div
            className="fixed inset-0 z-[200] flex flex-col bg-navy-950/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${name} ${view.label.toLowerCase()}`}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
              <p className="text-sm font-semibold">
                {short} · {view.label}
              </p>
              <button
                type="button"
                onClick={() => setZoom(false)}
                className="rounded-full p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close"
                autoFocus
              >
                <X size={20} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto overscroll-contain">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.image} alt={view.alt} className="mx-auto block h-auto w-[200%] max-w-none sm:w-[140%] lg:w-auto lg:max-w-full" />
            </div>
            <p className="px-4 py-3 text-center text-xs text-white/60">Drag to look around. From the project brochure; not to scale.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/** Two small leaves growing from the title. */
function Sprout() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 48 48"
      className="absolute -top-[0.55em] right-[-0.35em] h-[0.6em] w-[0.6em] origin-bottom-left animate-[sprout_0.9s_cubic-bezier(.22,1,.36,1)_both]"
    >
      <path d="M22 46c0-12 1-20 4-27" stroke="#3f7d3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M25 22C17 22 9 16 7 6c10 0 17 5 18 16z" fill="#4c9a3f" />
      <path d="M26 19c2-9 9-15 19-16-1 10-8 17-19 16z" fill="#2f7a34" />
    </svg>
  );
}
