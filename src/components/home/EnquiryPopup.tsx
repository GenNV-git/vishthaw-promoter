'use client';

import { useEffect, useRef, useState } from 'react';
import Image from '@/components/ui/Img';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Box, FileCheck, Loader2, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { prefetchLeads, submitEnquiry } from '@/lib/leads-client';
import { isValidIndianMobile } from '@/lib/utils/phone';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils/cn';
import type { ProjectOption } from '@/components/forms/EnquiryForm';
import entrancePhoto from '../../../public/img/green-paradise-entrance-popup.jpg';
import { StarScatter } from '@/components/brand/StarScatter';

/**
 * Call-back form that opens once per visit, 15 seconds after the visitor
 * first lands on the site.
 *
 * - The 15 seconds are counted from the first page of the visit, not reset
 *   on every page change (start time is kept in sessionStorage).
 * - Shown at most once per browser session, and never again on this device
 *   once someone has submitted it.
 * - Skipped on pages that already show an enquiry form.
 * - Never opens on top of another overlay (brochure gate, PDF viewer, mobile
 *   menu). Those all lock page scroll, so we wait until the page is free.
 * - Phones get a bottom sheet (swipe down to close); larger screens get a
 *   two-panel dialog with the Green Paradise entrance photo.
 *
 * Submissions go to the same `enquiries` collection as the contact form, so
 * they appear in Admin -> Enquiries with no extra setup.
 */
const DELAY_MS = 15_000;
const START_KEY = 'vsVisitStart';
const SHOWN_KEY = 'vsEnquiryPopupShown';
const DONE_KEY = 'vsEnquirySubmitted';
const SKIP_PATHS = ['/enquire', '/contact', '/privacy'];

function read(store: 'session' | 'local', key: string): string | null {
  try {
    return (store === 'session' ? sessionStorage : localStorage).getItem(key);
  } catch {
    return null;
  }
}

function write(store: 'session' | 'local', key: string, value: string) {
  try {
    (store === 'session' ? sessionStorage : localStorage).setItem(key, value);
  } catch {
    /* storage blocked (private mode) - the popup simply may show again */
  }
}

/** Keeps the field in view above the phone keyboard once it has opened. */
function keepInView(e: React.FocusEvent<HTMLElement>) {
  const el = e.currentTarget;
  window.setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320);
}

const TRUST = [
  { icon: ShieldCheck, short: 'DTCP approved', long: 'DTCP approved layouts' },
  { icon: FileCheck, short: 'Clear titles', long: 'Clear title documents' },
  { icon: MapPin, short: 'Guided visits', long: 'Guided site visits' },
];

export type PickerLink = { projectId: string; href: string; name: string; total: number; open: number; shot: string };

/** The 3D picker that fits: the project picked in the form, else the project page being read, else the first. */
export function pickFor(pickers: PickerLink[], pathname: string | null, projectId?: string): PickerLink | null {
  return (
    (projectId && pickers.find((p) => p.projectId === projectId)) ||
    (pathname && pickers.find((p) => pathname === `/projects/${p.projectId}` || pathname.startsWith(`/projects/${p.projectId}/`))) ||
    pickers[0] ||
    null
  );
}

export function EnquiryPopup({
  projects,
  phone,
  pickers = [],
}: {
  projects: ProjectOption[];
  phone?: string;
  pickers?: PickerLink[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [projectId, setProjectId] = useState('');
  const picker = pickFor(pickers, pathname, projectId);
  const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const timer = useRef<number | undefined>(undefined);

  // Opened on purpose (e.g. "Enquire now" on a project page): no timers, no session limits.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<{ projectId?: string }>).detail?.projectId;
      if (id) setProjectId(id);
      setStatus('idle');
      setOpen(true);
      trackEvent('callback_popup_opened');
    };
    window.addEventListener('vs:open-enquiry', onOpen);
    return () => window.removeEventListener('vs:open-enquiry', onOpen);
  }, []);

  useEffect(() => {
    if (!pathname || SKIP_PATHS.some((p) => pathname.startsWith(p))) return;
    if (read('session', SHOWN_KEY) || read('local', DONE_KEY)) return;

    let start = Number(read('session', START_KEY));
    if (!start) {
      start = Date.now();
      write('session', START_KEY, String(start));
    }

    function tryOpen() {
      // Another overlay is open - check again shortly instead of stacking.
      if (document.body.style.overflow === 'hidden') {
        timer.current = window.setTimeout(tryOpen, 4000);
        return;
      }
      write('session', SHOWN_KEY, '1');
      setOpen(true);
      trackEvent('callback_popup_shown');
    }

    const remaining = Math.max(0, DELAY_MS - (Date.now() - start));
    timer.current = window.setTimeout(tryOpen, remaining);
    return () => window.clearTimeout(timer.current);
  }, [pathname]);

  async function handleSubmit(e: React.FormEvent) {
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
        message: 'Requested a call back from the website pop-up.',
        source: 'enquire',
      });
      write('local', DONE_KEY, '1');
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  const close = () => setOpen(false);
  const firstName = name.trim().split(/\s+/)[0];
  const tel = phone?.replace(/\s/g, '');

  return (
    <Modal
      open={open}
      onClose={close}
      sheet
      labelledBy="enquiry-popup-title"
      className="max-w-[880px] border-navy-900/10 bg-white p-0 sm:rounded-[22px]"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] md:min-h-[540px] md:grid-cols-[0.92fr_1.08fr]">
        {/* ---------- Blue panel with the entrance photo, shown whole (tablet / desktop) ---------- */}
        <div className="relative hidden overflow-hidden bg-gradient-to-br from-navy-900 to-navy-950 p-8 text-white md:flex md:flex-col">
          <StarScatter tone="light" seed={23} spacing={100} className="absolute inset-0" />
          <div aria-hidden className="absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-gold-500/25 blur-3xl" />
          <div className="relative">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-gold-400">VISHTHAW PROMOTERS</p>
            <p className="mt-3 font-display text-[26px] font-semibold leading-snug">
              See the plots in person <span className="text-gold-400">before you decide.</span>
            </p>
          </div>
          <figure className="relative mt-6 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_24px_40px_-22px_rgba(0,0,0,0.7)]">
            <Image src={entrancePhoto} alt="" placeholder="blur" sizes="380px" className="h-auto w-full rounded-xl" />
          </figure>
          <ul className="relative mt-6 space-y-3 text-sm text-white/90">
            {TRUST.map(({ icon: Icon, long }) => (
              <li key={long} className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-gold-500 text-navy-950">
                  <Icon size={14} />
                </span>
                {long}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative min-w-0">
          {/* ---------- Blue header (phones / small tablets) ---------- */}
          <div className="relative h-[86px] overflow-hidden bg-gradient-to-br from-navy-900 to-navy-950 md:hidden">
            <StarScatter tone="light" seed={29} spacing={64} minSize={9} maxSize={16} className="absolute inset-0" />
            <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold-500/30 blur-2xl" />
            <span aria-hidden className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-gold-500 via-gold-400 to-transparent" />
          </div>

          {/* ---------- Form / thank-you ---------- */}
          <div className="px-6 pb-6 pt-4 sm:px-9 sm:pb-8 md:pt-10">
            {status === 'sent' ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center py-6 text-center md:min-h-[440px] md:justify-center"
              >
                <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden>
                  <circle cx="32" cy="32" r="30" fill="rgb(var(--gold-500) / 0.12)" />
                  <motion.circle
                    cx="32" cy="32" r="30" fill="none" stroke="rgb(var(--gold-600))" strokeWidth="1.5"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M20 33 l8 8 l16 -17" fill="none" stroke="rgb(var(--navy-900))" strokeWidth="3"
                    strokeLinecap="round" strokeLinejoin="round"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, delay: 0.55, ease: 'easeOut' }}
                  />
                </svg>
                <h2 id="enquiry-popup-title" className="mt-6 font-display text-[30px] font-semibold leading-tight text-navy-900">
                  Thank you{firstName ? `, ${firstName}` : ''}.
                </h2>
                <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-charcoal-700">
                  Our team will call you shortly to talk through plots, prices and a site visit.
                </p>
                {picker && (
                  <Link
                    href={picker.href}
                    onClick={() => {
                      trackEvent('picker_from_callback');
                      close();
                    }}
                    className="btn-sheen relative mt-8 flex h-[52px] w-full max-w-sm items-center justify-center gap-2 rounded-lg bg-brand-600 text-[15px] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(16,108,182,0.8)]"
                  >
                    <Box size={17} /> Choose your plot in 3D meanwhile
                  </Link>
                )}
                <button
                  type="button"
                  onClick={close}
                  className={cn(
                    'text-sm font-medium',
                    picker
                      ? 'mt-4 text-charcoal-500 underline-offset-4 hover:text-brand-600 hover:underline'
                      : 'mt-8 rounded-lg bg-brand-600 px-8 py-3 text-white'
                  )}
                >
                  Close
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} onFocusCapture={prefetchLeads} noValidate>
                <p className="flex items-center gap-2 text-[10.5px] font-semibold tracking-[0.22em] text-gold-600 md:text-[11px]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inset-0 animate-ping rounded-full bg-gold-500/70" />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-gold-500" />
                  </span>
                  PERSONAL CALL BACK
                </p>
                <h2
                  id="enquiry-popup-title"
                  className="mt-2 pr-10 font-display text-[29px] font-semibold leading-[1.1] text-navy-900 sm:text-[34px] md:mt-3"
                >
                  Get a <span className="swoosh">call back</span>
                </h2>
                <p className="mt-2.5 text-[14.5px] leading-relaxed text-charcoal-700">
                  Leave your number and our team will call you about available plots, prices and site visits.
                </p>
                {/* trust points - phones (the photo panel lists them on larger screens) */}
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 md:hidden">
                  {TRUST.map(({ icon: Icon, short }) => (
                    <li key={short} className="flex items-center gap-1.5 text-[12px] text-charcoal-700">
                      <Icon size={13} className="text-gold-600" />
                      {short}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 space-y-3 md:mt-6 md:space-y-3.5">
                  <Field
                    id="pop-name"
                    label="Your name"
                    icon={User}
                    error={errors.name}
                    autoComplete="name"
                    autoCapitalize="words"
                    enterKeyHint="next"
                    value={name}
                    onChange={(v) => {
                      setName(v);
                      if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                    }}
                  />
                  <Field
                    id="pop-mobile"
                    label="Mobile number"
                    icon={Phone}
                    prefix="+91"
                    error={errors.mobile}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    enterKeyHint="send"
                    maxLength={14}
                    value={mobile}
                    onChange={(v) => {
                      setMobile(v);
                      if (errors.mobile) setErrors((x) => ({ ...x, mobile: undefined }));
                    }}
                  />
                </div>

                {projects.length > 0 && (
                  <fieldset className="mt-4 md:mt-5">
                    <legend className="text-[11px] font-semibold tracking-[0.16em] text-charcoal-500">
                      INTERESTED IN <span className="font-normal tracking-normal text-charcoal-500/70">(optional)</span>
                    </legend>
                    {projects.length <= 5 ? (
                      <div className="-mx-6 mt-2.5 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
                        {[{ id: '', name: 'Any project' }, ...projects].map((p) => {
                          const on = projectId === p.id;
                          return (
                            <button
                              key={p.id || 'any'}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setProjectId(p.id)}
                              className={cn(
                                'shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-[13px] font-medium transition-all duration-300 ease-premium',
                                on
                                  ? 'border-navy-900 bg-navy-900 text-white shadow-[0_0_0_3px_rgba(13,40,68,0.10)]'
                                  : 'border-navy-900/10 bg-white text-charcoal-700 hover:border-navy-900/40 hover:text-navy-900'
                              )}
                            >
                              {p.name}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <select
                        aria-label="Interested in"
                        value={projectId}
                        onChange={(e) => setProjectId(e.target.value)}
                        className="mt-2.5 h-[52px] w-full rounded-xl border border-navy-900/10 bg-sand-100/50 px-4 text-[16px] text-navy-900 focus:border-brand-600 focus:outline-none"
                      >
                        <option value="">Any project</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </fieldset>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="btn-sheen relative mt-5 flex h-[54px] w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-[15px] font-semibold text-white shadow-[0_16px_34px_-16px_rgba(16,108,182,0.9)] hover:bg-brand-700 transition-transform duration-300 ease-premium hover:-translate-y-0.5 active:scale-[0.99] disabled:translate-y-0 disabled:opacity-75"
                >
                  {status === 'sending' ? (
                    <>
                      <Loader2 size={17} className="animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      Request a call back <ArrowRight size={17} />
                    </>
                  )}
                </button>

                {status === 'error' && (
                  <p role="alert" className="mt-3 text-sm text-red-600">
                    Your request didn&apos;t go through. Check your connection and try again.
                  </p>
                )}

                {tel && (
                  <p className="mt-3.5 text-center text-[13px] text-charcoal-500">
                    Prefer to talk now?{' '}
                    <a href={`tel:${tel}`} className="font-semibold text-brand-600 underline-offset-4 hover:underline">
                      Call {phone}
                    </a>
                  </p>
                )}

                <div className="mt-5 flex items-center justify-between gap-4 text-xs text-charcoal-500">
                  <span>
                    We only use your number to contact you about Vishthaw Promoters.{' '}
                    <Link href="/privacy" className="underline underline-offset-2 hover:text-brand-600">
                      Privacy
                    </Link>
                  </span>
                  <button
                    type="button"
                    onClick={close}
                    className="shrink-0 py-1 text-charcoal-500 underline-offset-2 hover:text-brand-600 hover:underline"
                  >
                    Not now
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

/** Field with a label that floats up when it has focus or a value. */
const FLOAT = 'top-[16px] text-[10.5px] font-semibold uppercase tracking-[0.12em]';
function Field({
  id,
  label,
  icon: Icon,
  prefix,
  error,
  value,
  onChange,
  ...input
}: {
  id: string;
  label: string;
  icon: typeof User;
  prefix?: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id' | 'prefix'>) {
  return (
    <div>
      <div
        className={cn(
          'flex items-center rounded-xl border bg-sand-100/50 transition-[border-color,background-color,box-shadow] duration-300 ease-premium focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(13,40,68,0.10)]',
          error ? 'border-red-500/70' : 'border-navy-900/10 focus-within:border-brand-600'
        )}
      >
        <Icon size={18} aria-hidden className="ml-4 shrink-0 text-gold-600" />
        <div className="relative flex-1">
          {prefix && (
            <span aria-hidden className="pointer-events-none absolute left-3 top-[18px] flex h-[40px] items-center gap-2.5 text-[16px] text-navy-900">
              {prefix}
              <span className="h-4 w-px bg-sand-200" />
            </span>
          )}
          <input
            id={id}
            {...input}
            value={value}
            placeholder=" "
            onChange={(e) => onChange(e.target.value)}
            onFocus={keepInView}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-err` : undefined}
            className={cn(
              'peer h-[58px] w-full rounded-r-xl bg-transparent pr-3 pt-[18px] text-[16px] text-navy-900 outline-none',
              prefix ? 'pl-[52px]' : 'pl-3'
            )}
          />
          <label
            htmlFor={id}
            className={cn(
              'pointer-events-none absolute left-3 -translate-y-1/2 transition-all duration-200 ease-premium',
              prefix
                ? `${FLOAT} text-charcoal-500 peer-focus:text-brand-600`
                : `top-1/2 text-[15px] text-charcoal-500 peer-focus:top-[16px] peer-focus:text-[10.5px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.12em] peer-focus:text-brand-600 peer-[:not(:placeholder-shown)]:top-[16px] peer-[:not(:placeholder-shown)]:text-[10.5px] peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-[0.12em]`
            )}
          >
            {label}
          </label>
        </div>
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-1.5 pl-1 text-[13px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
