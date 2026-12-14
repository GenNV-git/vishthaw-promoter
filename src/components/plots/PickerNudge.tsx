'use client';

import { useEffect, useState } from 'react';
import Image from '@/components/ui/Img';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Box, X } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { pickFor, type PickerLink } from '@/components/home/EnquiryPopup';

/**
 * PICKER-NUDGE - a card that invites the visitor to choose a plot in the 3D
 * plot picker, 40 seconds into the visit.
 *
 * - The 40 seconds count from the first page of the visit (same start time
 *   as the call-back pop-up), not from each page change.
 * - Once per visit. Never shown to someone who has already opened the 3D
 *   picker in this visit, and not on the picker, enquiry, contact or
 *   privacy pages.
 * - Waits while another pop-up or the mobile menu is open (and a few seconds
 *   after it closes), and while the home page's own 3D preview is on screen
 *   (they are already looking at it).
 * - Phones: slides up above the bottom Call / WhatsApp bar, swipe it away.
 *   Desktop: a card in the bottom-right corner.
 */
const DELAY_MS = 40_000;
const START_KEY = 'vsVisitStart';
const SHOWN_KEY = 'vsPickerNudgeShown';
const SEEN_KEY = 'vsPickerSeen';
const SKIP_PATHS = ['/enquire', '/contact', '/privacy', '/admin'];

function read(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* storage blocked - the card may simply show again */
  }
}

const overlayOpen = () => document.body.style.overflow === 'hidden';
function previewOnScreen() {
  const el = document.getElementById('PLOT-3D-SHOWCASE');
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25;
}

export function PickerNudge({ pickers }: { pickers: PickerLink[] }) {
  const pathname = usePathname();
  // on a project's page, the nudge is for that project's layout
  const picker = pickFor(pickers, pathname) as PickerLink;
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  const [hidden, setHidden] = useState(false); // another overlay is open right now

  const onPicker = !!pathname && pickers.some((p) => pathname.startsWith(p.href));
  const skip = !pathname || onPicker || SKIP_PATHS.some((p) => pathname.startsWith(p));

  // schedule
  useEffect(() => {
    if (onPicker) write(SEEN_KEY, '1');
    if (skip || read(SEEN_KEY) || read(SHOWN_KEY)) return;

    let start = Number(read(START_KEY));
    if (!start) {
      start = Date.now();
      write(START_KEY, String(start));
    }
    let t = 0;
    let busyAt = 0; // when a pop-up was last seen open
    const attempt = () => {
      if (overlayOpen()) busyAt = Date.now();
      // wait while something else is open, and give the visitor a few
      // seconds after closing it before showing another card
      if (busyAt && Date.now() - busyAt < 6000) {
        t = window.setTimeout(attempt, 2000);
        return;
      }
      if (previewOnScreen()) {
        t = window.setTimeout(attempt, 4000);
        return;
      }
      write(SHOWN_KEY, '1');
      setShow(true);
      trackEvent('picker_nudge_shown');
    };
    t = window.setTimeout(attempt, Math.max(0, DELAY_MS - (Date.now() - start)));
    return () => window.clearTimeout(t);
  }, [skip, onPicker]);

  // step aside while a dialog or the mobile menu holds the page
  useEffect(() => {
    if (!show) return;
    const sync = () => setHidden(overlayOpen());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.body, { attributes: true, attributeFilter: ['style'] });
    return () => mo.disconnect();
  }, [show]);

  const dismiss = () => {
    setShow(false);
    trackEvent('picker_nudge_dismissed');
  };

  const visible = show && !hidden && !skip;

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          role="complementary"
          aria-labelledby="picker-nudge-title"
          className="fixed inset-x-3 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.75rem)] z-[146] sm:inset-x-auto sm:right-5 sm:w-[372px] lg:bottom-6 lg:right-6"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          drag={reduce ? false : 'y'}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.05, bottom: 0.8 }}
          onDragEnd={(_, i) => {
            if (i.offset.y > 60 || i.velocity.y > 450) dismiss();
          }}
        >
          <div className="nudge-card relative overflow-hidden rounded-[22px] border border-gold-400/25 bg-navy-950/95 text-ivory-100 shadow-[0_30px_70px_-25px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.03)_inset] backdrop-blur-xl">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gold-500/20 blur-[60px]" />

            <div className="relative grid grid-cols-[104px_1fr] gap-4 p-3 pr-4 sm:block sm:p-0">
              {/* 3D preview */}
              <Link
                href={picker.href}
                onClick={() => trackEvent('picker_nudge_click', { from: 'image' })}
                tabIndex={-1}
                aria-hidden
                className="nudge-shot relative block min-h-[124px] overflow-hidden rounded-2xl sm:h-[172px] sm:rounded-none"
              >
                <Image
                  src={picker.shot}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 372px, 104px"
                  className="object-cover object-[46%_50%] sm:object-center"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent sm:from-navy-950" />
                <span className="nudge-scan absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-gold-300/25 to-transparent" />
                <span className="absolute left-2 top-2 rounded-md border border-gold-300/50 bg-navy-950/70 px-1.5 py-0.5 text-[10px] font-bold tracking-[0.12em] text-gold-300 backdrop-blur sm:left-4 sm:top-4">
                  3D
                </span>
              </Link>

              {/* text */}
              <div className="min-w-0 sm:px-5 sm:pb-5 sm:pt-1">
                <p className="flex items-center gap-2 pr-8 text-[10px] font-semibold tracking-[0.18em] text-gold-300 sm:pr-0">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/70" />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  </span>
                  LIVE PLOT AVAILABILITY
                </p>
                <h3 id="picker-nudge-title" className="mt-1.5 font-display text-[19px] leading-snug sm:mt-2 sm:text-[22px]">
                  Choose your plot <em className="text-gold-300">in 3D</em>
                </h3>
                <p className="mt-1 text-[12.5px] leading-snug text-ivory-100/65 sm:mt-1.5 sm:text-[13.5px]">
                  <span className="font-semibold text-ivory-100">{picker.open}</span> of {picker.total} plots available at{' '}
                  {picker.name}
                  <span className="hidden sm:inline">. Walk the layout, compare sizes and send a booking request.</span>
                </p>
                <div className="mt-3 flex items-center gap-3 sm:mt-4">
                  <Link
                    href={picker.href}
                    onClick={() => trackEvent('picker_nudge_click', { from: 'button' })}
                    className="btn-sheen relative inline-flex h-10 items-center gap-1.5 rounded-lg bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 pl-4 pr-3.5 text-[13px] font-semibold text-navy-950 shadow-[0_10px_24px_-12px_rgb(var(--gold-500)/0.9)] sm:h-11 sm:px-5 sm:text-sm"
                  >
                    <Box size={15} className="sm:hidden" /> Open 3D layout <ArrowRight size={15} />
                  </Link>
                  <button
                    type="button"
                    onClick={dismiss}
                    className="text-[12.5px] font-medium text-ivory-100/55 underline-offset-4 hover:text-ivory-100 hover:underline"
                  >
                    Later
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={dismiss}
              aria-label="Close"
              className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full border border-ivory-100/15 bg-navy-950/60 text-ivory-100/80 backdrop-blur-md transition-colors hover:border-gold-400/50 hover:text-gold-300 sm:right-3 sm:top-3"
            >
              <X size={15} />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
