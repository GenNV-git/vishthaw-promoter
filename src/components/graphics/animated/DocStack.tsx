'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import { MOTION_GLOBAL } from '@/components/motion/motion-tokens';

/**
 * A small stack of brochure pages: the back pages fan gently, the front
 * page's lines write themselves in and a gold seal settles on the corner.
 */
export function DocStack({ small = false, className }: { small?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const line = (d: string, delay: number, gold = false) => (
    <motion.path
      d={d}
      stroke={gold ? 'rgb(var(--gold-400))' : 'rgb(var(--ivory-100) / 0.45)'}
      strokeWidth={gold ? 2.2 : 1.6}
      strokeLinecap="round"
      initial={{ pathLength: reduce ? 1 : 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay, ease: MOTION_GLOBAL.ease }}
    />
  );
  return (
    <svg viewBox="0 0 120 96" className={cn(small ? 'h-16 w-20' : 'h-24 w-[120px]', className)} fill="none" aria-hidden>
      <g className="doc-fan" style={{ ['--r0' as string]: '-14deg', ['--r1' as string]: '-18deg' }}>
        <rect x="34" y="12" width="46" height="62" rx="4" fill="rgb(var(--navy-800))" stroke="rgb(var(--ivory-100) / 0.15)" />
      </g>
      <g className="doc-fan" style={{ ['--r0' as string]: '10deg', ['--r1' as string]: '14deg', animationDelay: '-2s' }}>
        <rect x="40" y="12" width="46" height="62" rx="4" fill="rgb(var(--navy-800))" stroke="rgb(var(--ivory-100) / 0.15)" />
      </g>
      <rect x="37" y="16" width="46" height="62" rx="4" fill="rgb(var(--navy-900))" stroke="rgb(var(--gold-400) / 0.55)" />
      <rect x="43" y="22" width="34" height="16" rx="2" fill="rgb(var(--gold-500) / 0.18)" />
      {line('M45 46 H75', 0.2)}
      {line('M45 53 H70', 0.35)}
      {line('M45 60 H64', 0.5)}
      <motion.g
        initial={{ scale: reduce ? 1 : 1.8, opacity: reduce ? 1 : 0, rotate: -20 }}
        whileInView={{ scale: 1, opacity: 1, rotate: -8 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.75, ease: MOTION_GLOBAL.ease }}
        style={{ transformOrigin: '78px 70px' }}
      >
        <circle cx="78" cy="70" r="9" fill="rgb(var(--navy-950))" stroke="rgb(var(--gold-400))" />
        <path d="M74.5 70 L77 72.5 L81.5 67.5" stroke="rgb(var(--gold-300))" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  );
}
