'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  Car,
  Loader2,
  LocateFixed,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  User,
} from 'lucide-react';
import { prefetchLeads, submitEnquiry } from '@/lib/leads-client';
import { isValidIndianMobile } from '@/lib/utils/phone';
import { trackEvent } from '@/lib/analytics';
import {
  describeDistance,
  distanceBand,
  formatKm,
  formatMinutes,
  saveDistance,
  type DistanceResult,
} from '@/lib/distance';
import { cn } from '@/lib/utils/cn';
import { WHATSAPP_DIGITS } from '@/lib/whatsapp';

/**
 * DISTANCE-FINDER - "How far is it from me?" on a project's location board.
 *
 * Tap -> the phone asks for location permission -> /api/distance works out
 * the road distance and drive time to the gate and the visitor's town.
 * Blocked, or on a computer: type a town instead. The result leads straight
 * into "Plan my site visit" (name, mobile, when), so the enquiry arrives with
 * where they are coming from and when they want to come - a warmer lead.
 * Every later enquiry from this browser also carries the town and distance.
 */

type View = 'idle' | 'locating' | 'measuring' | 'typing' | 'result';
const QUICK = ['Chengalpattu', 'Tambaram', 'Guduvanchery', 'Chennai'];
const WHEN = ['Today', 'Tomorrow', 'This weekend', 'Not sure yet'];
const EASE = [0.22, 1, 0.36, 1] as const;

export function DistanceFinder({
  layoutId,
  projectId,
  projectName,
  dest,
  phone,
}: {
  layoutId: string;
  projectId?: string;
  projectName: string;
  dest: { lat: number; lng: number };
  phone?: string;
}) {
  const reduce = useReducedMotion();
  const [view, setView] = useState<View>('idle');
  const [note, setNote] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [r, setR] = useState<DistanceResult | null>(null);
  const [typedFrom, setTypedFrom] = useState('');
  const [geoOk, setGeoOk] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setGeoOk(typeof navigator !== 'undefined' && 'geolocation' in navigator), []);
  useEffect(() => {
    if (view === 'typing') window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
  }, [view]);

  async function measure(payload: { lat: number; lng: number } | { q: string }) {
    setView('measuring');
    setNote(null);
    try {
      const res = await fetch('/api/distance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ layoutId, projectId, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'We could not work out the distance right now.');
      const result = data as DistanceResult;
      setR(result);
      saveDistance(result, layoutId);
      trackEvent('distance_check', { band: distanceBand(result.km), method: result.method, mode: result.mode });
      setView('result');
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'We could not work out the distance right now.');
      setView('typing');
    }
  }

  function locateMe() {
    if (!geoOk) {
      setNote('Your browser cannot share location here. Type your town instead.');
      setView('typing');
      return;
    }
    setView('locating');
    setNote(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => measure({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => {
        setNote(
          err.code === err.PERMISSION_DENIED
            ? 'Location is switched off for this site. Type your town or area instead.'
            : 'We could not get your location. Type your town or area instead.'
        );
        setView('typing');
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 5 * 60 * 1000 }
    );
  }

  function submitTyped(text: string) {
    const t = text.trim();
    if (t.length < 2) return;
    setTypedFrom(t);
    measure({ q: t });
  }

  const busy = view === 'locating' || view === 'measuring';

  return (
    <div className="relative isolate overflow-hidden rounded-[22px] border border-gold-500/30 bg-navy-950 text-ivory-100 shadow-[0_30px_60px_-34px_rgba(13,40,68,0.85)]">
      <div aria-hidden className="pointer-events-none absolute -right-20 -top-24 -z-10 h-56 w-56 rounded-full bg-gold-500/20 blur-[70px]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(rgb(var(--gold-300))_1px,transparent_1px)] [background-size:18px_18px]"
      />

      <AnimatePresence mode="wait" initial={false}>
        {view !== 'result' ? (
          <motion.div
            key="ask"
            className="p-5 sm:p-6"
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <div className="flex items-start gap-3.5">
              <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-navy-950">
                <span className="absolute inset-0 animate-ping rounded-full bg-gold-400/30 [animation-duration:2.4s]" />
                <LocateFixed size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold tracking-[0.2em] text-gold-300">PLAN YOUR VISIT</p>
                <h4 className="mt-1 font-display text-[21px] leading-tight sm:text-[23px]">
                  How far is {projectName} <em className="text-gold-300">from you?</em>
                </h4>
              </div>
            </div>

            {view === 'typing' ? (
              <div className="mt-5">
                {note && <p className="mb-3 rounded-lg bg-white/[0.06] px-3 py-2 text-[13px] leading-snug text-ivory-100/80">{note}</p>}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitTyped(q);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-ivory-100/15 bg-white/[0.05] p-1.5 pl-3.5 focus-within:border-gold-400/80"
                >
                  <Search size={17} className="shrink-0 text-gold-400" aria-hidden />
                  <label htmlFor="df-q" className="sr-only">
                    Your town or area
                  </label>
                  <input
                    ref={inputRef}
                    id="df-q"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Town or area"
                    autoComplete="address-level2"
                    enterKeyHint="search"
                    maxLength={80}
                    className="min-w-0 flex-1 bg-transparent py-2 text-[16px] text-ivory-100 placeholder:text-ivory-100/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={q.trim().length < 2}
                    className="rounded-lg bg-gradient-to-b from-gold-300 to-gold-600 px-4 py-2.5 text-[13px] font-semibold text-navy-950 disabled:opacity-50"
                  >
                    Check
                  </button>
                </form>
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setQ(t);
                        submitTyped(t);
                      }}
                      className="rounded-full border border-ivory-100/15 px-3 py-1.5 text-[12.5px] text-ivory-100/75 transition-colors hover:border-gold-400/60 hover:text-ivory-100"
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {geoOk && (
                  <button
                    type="button"
                    onClick={locateMe}
                    className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-gold-300 underline-offset-4 hover:underline"
                  >
                    <LocateFixed size={14} /> Use my location instead
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={locateMe}
                  disabled={busy}
                  className="btn-sheen relative flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 text-[15px] font-semibold text-navy-950 shadow-[0_14px_30px_-14px_rgb(var(--gold-500)/0.9)] transition-transform duration-300 ease-premium hover:-translate-y-0.5 disabled:translate-y-0"
                >
                  {busy ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      {view === 'locating' ? 'Waiting for your location…' : 'Measuring the road…'}
                    </>
                  ) : (
                    <>
                      <Navigation size={17} /> How far is it from me?
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNote(null);
                    setView('typing');
                  }}
                  disabled={busy}
                  className="mt-3 w-full text-center text-[13px] text-ivory-100/65 underline-offset-4 hover:text-ivory-100 hover:underline disabled:opacity-40"
                >
                  or type your town
                </button>
              </div>
            )}

            <p className="mt-4 flex items-start gap-2 border-t border-ivory-100/10 pt-3.5 text-[11.5px] leading-snug text-ivory-100/50">
              <Lock size={12} className="mt-0.5 shrink-0" />
              We use your location once to work out the distance and keep only your town, never your exact location.
            </p>
          </motion.div>
        ) : (
          r && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: reduce ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <Result
                r={r}
                projectName={projectName}
                projectId={projectId}
                dest={dest}
                typedFrom={typedFrom}
                phone={phone}
                onChange={() => {
                  setNote(null);
                  setView('typing');
                }}
              />
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Result({
  r,
  projectName,
  projectId,
  dest,
  typedFrom,
  phone,
  onChange,
}: {
  r: DistanceResult;
  projectName: string;
  projectId?: string;
  dest: { lat: number; lng: number };
  typedFrom: string;
  phone?: string;
  onChange: () => void;
}) {
  const reduce = useReducedMotion();
  const [plan, setPlan] = useState(false);
  const here = r.km < 0.5;
  const far = r.mode === 'straight' || r.km > 400;
  const long = !far && r.km > 120;
  const origin = r.method === 'typed' ? `&origin=${encodeURIComponent(typedFrom || r.place)}` : '';
  const directions = `https://www.google.com/maps/dir/?api=1${origin}&destination=${dest.lat},${dest.lng}&travelmode=driving`;
  const wa = WHATSAPP_DIGITS;
  const waText = encodeURIComponent(
    `Hello Vishthaw Promoters, I'm in ${r.town === 'your location' ? 'another city' : r.town} and would like a WhatsApp video tour of ${projectName} plots.`
  );
  const fromLabel = r.place === 'your location' ? 'From your location' : `From near ${r.place}`;
  const tip = here
    ? "You're right at the layout. Call us and we'll walk you through the plots."
    : far
      ? 'Too far to pop in? Ask us for a live WhatsApp video tour of the plots and the road.'
      : r.km <= 25
        ? 'A short drive. Our team can meet you at the entrance and walk you through the plots.'
        : long
          ? 'A longer journey. Tell us when you can come and we will plan the visit around your travel, or ask for a WhatsApp video tour first.'
          : 'An easy trip. Tell us when you can come and we will plan the visit around your travel.';

  return (
    <div className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="flex min-w-0 items-start gap-1.5 text-[12.5px] leading-snug text-ivory-100/70">
          <MapPin size={14} className="mt-0.5 shrink-0 text-gold-400" />
          <span className="min-w-0">{fromLabel}</span>
        </p>
        <button type="button" onClick={onChange} className="shrink-0 text-[12.5px] font-medium text-gold-300 underline-offset-4 hover:underline">
          Change
        </button>
      </div>

      {here ? (
        <p className="mt-3 font-display text-[30px] leading-tight">You&apos;re at {projectName}!</p>
      ) : (
        <div className="mt-3 flex flex-wrap items-end gap-x-4 gap-y-1">
          <p className="font-display text-[44px] leading-none text-gold-300 sm:text-[48px]">
            {r.mode !== 'road' && <span className="mr-1 text-[0.6em] align-top text-gold-300/80">≈</span>}
            {formatKm(r.km)}
            <span className="ml-1.5 text-[18px] text-ivory-100/80">km</span>
          </p>
          {r.minutes != null && (
            <p className="flex items-center gap-1.5 pb-1 text-[15px] text-ivory-100">
              <Car size={17} className="text-gold-400" /> about {formatMinutes(r.minutes)} by car
            </p>
          )}
        </div>
      )}
      {!here && (
        <p className="mt-1.5 text-[12.5px] text-ivory-100/55">
          {r.mode === 'road'
            ? `By road to the ${projectName} entrance.`
            : r.mode === 'estimate'
              ? 'Estimated road distance. Open Google Maps for the exact route.'
              : 'Straight-line distance.'}
        </p>
      )}

      {/* route line */}
      {!here && (
        <div aria-hidden className="relative mt-5 flex items-center gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-ivory-100/30 bg-white/10">
            <span className="h-2 w-2 rounded-full bg-ivory-100" />
          </span>
          <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="h-3 min-w-0 flex-1 overflow-visible">
            <motion.path
              d="M0 6 C 60 -4, 140 16, 200 6"
              fill="none"
              stroke="rgb(var(--gold-400))"
              strokeWidth="2"
              strokeDasharray="5 6"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: 'easeInOut', delay: 0.15 }}
            />
          </svg>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-navy-950">
            <MapPin size={15} />
          </span>
        </div>
      )}

      <p className="mt-4 text-[13.5px] leading-relaxed text-ivory-100/75">{tip}</p>

      <AnimatePresence initial={false} mode="wait">
        {plan ? (
          <motion.div
            key="plan"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="overflow-hidden"
          >
            <VisitForm r={r} projectName={projectName} projectId={projectId} onCancel={() => setPlan(false)} />
          </motion.div>
        ) : (
          <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {far && wa ? (
              <a
                href={`https://wa.me/${wa}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('video_tour_click', { band: distanceBand(r.km) })}
                className="btn-sheen relative flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 text-[14px] font-semibold text-navy-950"
              >
                <MessageCircle size={17} /> WhatsApp video tour
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPlan(true);
                  trackEvent('site_visit_open', { band: distanceBand(r.km) });
                }}
                className="btn-sheen relative flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 text-[14px] font-semibold text-navy-950 shadow-[0_12px_26px_-14px_rgb(var(--gold-500)/0.9)]"
              >
                <CalendarCheck size={17} /> Plan my site visit
              </button>
            )}
            {long && wa ? (
              <a
                href={`https://wa.me/${wa}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('video_tour_click', { band: distanceBand(r.km) })}
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-ivory-100/20 text-[14px] font-semibold text-ivory-100 transition-colors hover:border-gold-400/60"
              >
                <MessageCircle size={16} className="text-gold-400" /> WhatsApp video tour
              </a>
            ) : far && wa ? (
              <button
                type="button"
                onClick={() => setPlan(true)}
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-ivory-100/20 text-[14px] font-semibold text-ivory-100 transition-colors hover:border-gold-400/60"
              >
                <CalendarCheck size={16} className="text-gold-400" /> Plan a visit
              </button>
            ) : (
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('get_directions', { from: 'distance_finder' })}
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-ivory-100/20 text-[14px] font-semibold text-ivory-100 transition-colors hover:border-gold-400/60"
              >
                <Navigation size={16} className="text-gold-400" /> Get directions
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {r.mode !== 'straight' && r.place !== 'your location' && (
        <p className="mt-4 text-[10.5px] text-ivory-100/35">Route © openrouteservice.org · © OpenStreetMap contributors</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function VisitForm({
  r,
  projectName,
  projectId,
  onCancel,
}: {
  r: DistanceResult;
  projectName: string;
  projectId?: string;
  onCancel: () => void;
}) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [when, setWhen] = useState('');
  const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const town = r.town === 'your location' ? '' : r.town;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (status === 'sending') return;
    const next: typeof errors = {};
    if (!name.trim()) next.name = 'Enter your name.';
    if (!isValidIndianMobile(mobile)) next.mobile = 'Enter a 10-digit Indian mobile number.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus('sending');
    try {
      await submitEnquiry({
        name,
        mobileNumber: mobile,
        projectId: projectId || undefined,
        message: [
          `Site visit request for ${projectName}.`,
          `Coming ${describeDistance(r)} (${r.method === 'gps' ? 'shared location' : 'typed town'}).`,
          `Preferred time: ${when || 'not given'}.`,
        ].join('\n'),
        source: 'enquire',
      });
      setStatus('sent');
      trackEvent('site_visit_request', { band: distanceBand(r.km), when: when || 'not given' });
    } catch {
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div className="mt-5 rounded-xl border border-gold-400/30 bg-gold-500/10 p-4">
        <p className="font-display text-[20px] text-ivory-100">Thank you, {name.trim().split(/\s+/)[0]}.</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ivory-100/75">
          Our team will call you shortly to fix the time{when && when !== 'Not sure yet' ? ` for ${when.toLowerCase()}` : ''} and send you the
          location.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={send} onFocusCapture={prefetchLeads} noValidate className="mt-5 space-y-3">
      <p className="text-[13px] font-semibold text-ivory-100">Plan your visit{town ? ` from ${town}` : ''}</p>
      <Field id="df-name" icon={User} label="Your name" value={name} error={errors.name} autoComplete="name" onChange={(v) => {
        setName(v);
        if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
      }} />
      <Field id="df-mobile" icon={Phone} label="Mobile number" prefix="+91" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={14} value={mobile} error={errors.mobile} onChange={(v) => {
        setMobile(v);
        if (errors.mobile) setErrors((x) => ({ ...x, mobile: undefined }));
      }} />
      <div>
        <p className="text-[10.5px] font-semibold tracking-[0.16em] text-ivory-100/50">WHEN WOULD YOU LIKE TO COME?</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {WHEN.map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={when === w}
              onClick={() => setWhen(when === w ? '' : w)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors',
                when === w ? 'border-gold-400 bg-gold-400/15 text-gold-300' : 'border-ivory-100/15 text-ivory-100/70 hover:border-gold-400/50'
              )}
            >
              {w}
            </button>
          ))}
        </div>
      </div>
      <button
        type="submit"
        disabled={status === 'sending'}
        className="btn-sheen relative flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 text-[14px] font-semibold text-navy-950 disabled:opacity-75"
      >
        {status === 'sending' ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Sending…
          </>
        ) : (
          <>
            Request site visit <ArrowRight size={16} />
          </>
        )}
      </button>
      {status === 'error' && <p role="alert" className="text-[13px] text-red-300">That didn&apos;t go through. Check your connection and try again.</p>}
      <button type="button" onClick={onCancel} className="w-full text-center text-[12.5px] text-ivory-100/55 hover:text-ivory-100">
        Back
      </button>
    </form>
  );
}

function Field({
  id,
  icon: Icon,
  label,
  prefix,
  error,
  value,
  onChange,
  ...input
}: {
  id: string;
  icon: typeof User;
  label: string;
  prefix?: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id' | 'prefix'>) {
  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-3 rounded-xl border bg-white/[0.05] px-3.5 transition-colors focus-within:bg-white/[0.08]',
          error ? 'border-red-400/70' : 'border-ivory-100/15 focus-within:border-gold-400/80'
        )}
      >
        <Icon size={16} aria-hidden className="shrink-0 text-gold-400/85" />
        {prefix && (
          <span aria-hidden className="flex items-center gap-2.5 text-[16px] text-ivory-100/80">
            {prefix}
            <span className="h-4 w-px bg-ivory-100/20" />
          </span>
        )}
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          id={id}
          {...input}
          value={value}
          placeholder={label}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          className="h-12 min-w-0 flex-1 bg-transparent text-[16px] text-ivory-100 placeholder:text-ivory-100/40 focus:outline-none"
        />
      </div>
      {error && <p className="mt-1 pl-1 text-[12.5px] text-red-300">{error}</p>}
    </div>
  );
}
