'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MOTION_GLOBAL } from '@/components/motion/motion-tokens';

/**
 * INF-SECTION icons. Each one draws itself when its card scrolls into view
 * (Framer Motion pathLength) and has a quiet hover loop (CSS, see
 * "INF icons" in globals.css), driven by data-shown / data-active.
 *
 * Which drawing is used comes from the amenity's icon name / id / title as
 * entered in the admin dashboard, so admin control is kept. Anything we
 * don't have a drawing for shows `fallback` - the plain Lucide icon,
 * rendered on the server so the full icon set never ships to the browser.
 */
export type InfraKind = 'road' | 'water' | 'power' | 'light' | 'shield' | 'document';

export function infraKind(icon?: string, id?: string, title?: string): InfraKind | null {
  const k = `${icon ?? ''} ${id ?? ''} ${title ?? ''}`.toLowerCase();
  if (/route|road|signpost|milestone/.test(k)) return 'road';
  if (/drop|water/.test(k)) return 'water';
  if (/zap|bolt|electric|power|plug/.test(k)) return 'power';
  if (/lamp|light|bulb/.test(k)) return 'light';
  if (/shield|secur|lock|guard/.test(k)) return 'shield';
  if (/file|doc|approv|dtcp|rera|badge|stamp/.test(k)) return 'document';
  return null;
}

const STROKE = 'rgb(var(--gold-300))';

function useDraw(shown: boolean) {
  const reduce = useReducedMotion();
  return (delay = 0, duration: number = MOTION_GLOBAL.icon + 0.2) => ({
    initial: { pathLength: reduce ? 1 : 0, opacity: reduce ? 1 : 0 },
    animate: shown || reduce ? { pathLength: 1, opacity: 1 } : undefined,
    transition: { duration, ease: MOTION_GLOBAL.ease, delay },
  });
}

export function InfraIcon({
  kind,
  fallback,
  shown,
  active,
}: {
  kind: InfraKind | null;
  fallback?: React.ReactNode;
  shown: boolean;
  active: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const draw = useDraw(shown);
  const common = {
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: STROKE,
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'inf-icon h-9 w-9 overflow-visible sm:h-10 sm:w-10',
    'data-shown': shown,
    'data-active': active,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'road':
      return (
        <svg {...common}>
          <motion.path d="M11 43 L21 6" {...draw(0)} />
          <motion.path d="M37 43 L27 6" {...draw(0.08)} />
          <motion.path d="M7 43 H41" strokeOpacity=".45" {...draw(0.3, 0.4)} />
          <motion.path
            className="inf-lane"
            d="M24 41 V8"
            strokeDasharray="3.5 4"
            initial={{ opacity: 0 }}
            animate={shown ? { opacity: 1 } : undefined}
            transition={{ duration: 0.4, delay: 0.55 }}
          />
        </svg>
      );

    case 'water':
      return (
        <svg {...common}>
          <motion.path d="M24 5 C24 5 15 15.5 15 22.5 a9 9 0 0 0 18 0 C33 15.5 24 5 24 5 Z" {...draw(0, 0.8)} />
          <motion.path d="M19.6 23.5 a4.6 4.6 0 0 0 4.4 4.4" strokeOpacity=".7" {...draw(0.55, 0.4)} />
          <ellipse className="inf-ripple" cx="24" cy="40" rx="15" ry="3" />
          <ellipse className="inf-ripple r2" cx="24" cy="40" rx="15" ry="3" strokeOpacity=".6" />
        </svg>
      );

    case 'power': {
      const bolt = 'M27 4.5 L13 27 H23 L20 43.5 L35 19 H25 Z';
      return (
        <svg {...common}>
          <motion.path d={bolt} {...draw(0, 0.9)} />
          <path className="inf-pulse" d={bolt} pathLength={1} stroke="#fff" strokeWidth={2.2} />
        </svg>
      );
    }

    case 'light':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={`${uid}-cone`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgb(var(--gold-300))" stopOpacity=".55" />
              <stop offset="1" stopColor="rgb(var(--gold-300))" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="inf-cone" d="M28.5 12 L21 38 H44 L35.5 12 Z" fill={`url(#${uid}-cone)`} stroke="none" />
          <circle className="inf-cone" cx="32" cy="10.5" r="4.5" fill="rgb(var(--gold-300))" fillOpacity=".35" stroke="none" />
          <motion.path d="M16 43 V13 a5 5 0 0 1 5 -5 H28" {...draw(0, 0.8)} />
          <motion.path d="M27.5 8 H36.5 L34.5 12 H29.5 Z" {...draw(0.45, 0.35)} />
          <motion.path d="M11 43 H21" {...draw(0.15, 0.3)} />
        </svg>
      );

    case 'shield': {
      const shield = 'M24 5 L38 10 V22 C38 31.5 32 38.5 24 43 C16 38.5 10 31.5 10 22 V10 Z';
      return (
        <svg {...common}>
          <defs>
            <clipPath id={`${uid}-clip`}>
              <path d={shield} />
            </clipPath>
            <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="rgb(var(--gold-300))" stopOpacity="0" />
              <stop offset=".5" stopColor="rgb(var(--gold-300))" stopOpacity=".5" />
              <stop offset="1" stopColor="rgb(var(--gold-300))" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g clipPath={`url(#${uid}-clip)`}>
            <path className="inf-sweep" d="M2 0 H14 L4 48 H-8 Z" fill={`url(#${uid}-sheen)`} stroke="none" />
          </g>
          <motion.path d={shield} {...draw(0, 0.9)} />
          <motion.path d="M17.5 23.5 L22 28 L31 19" strokeWidth={2} {...draw(0.6, 0.4)} />
        </svg>
      );
    }

    case 'document':
      return (
        <svg {...common}>
          <motion.path d="M12 5 H28 L35 12 V43 H12 Z" {...draw(0, 0.8)} />
          <motion.path d="M28 5 V12 H35" {...draw(0.35, 0.3)} />
          <motion.path d="M17 18 H26" strokeOpacity=".7" {...draw(0.45, 0.25)} />
          <motion.path d="M17 23 H30" strokeOpacity=".7" {...draw(0.55, 0.25)} />
          <motion.path d="M17 28 H23" strokeOpacity=".7" {...draw(0.65, 0.25)} />
          <g className="inf-stamp">
            <circle cx="33" cy="36" r="7" fill="rgb(var(--navy-900))" stroke="rgb(var(--gold-400))" />
            <circle cx="33" cy="36" r="5" stroke="rgb(var(--gold-400))" strokeOpacity=".5" strokeWidth={0.8} />
            <path d="M30.2 36 L32.3 38.1 L36 34.2" stroke="rgb(var(--gold-300))" strokeWidth={1.8} />
          </g>
        </svg>
      );

    default:
      return (
        <motion.span
          className="inline-flex"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={shown ? { opacity: 1, scale: active ? 1.08 : 1 } : undefined}
          transition={{ duration: MOTION_GLOBAL.icon, ease: MOTION_GLOBAL.ease }}
        >
          {fallback}
        </motion.span>
      );
  }
}
