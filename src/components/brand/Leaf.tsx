import { cn } from '@/lib/utils/cn';

/* The Green Paradise leaf, used as a light green accent across the site. */

const LEAF = 'M0 0 C18 -16 44 -15 60 0 C44 15 18 16 0 0 Z';

/** One small leaf (for labels and list markers). */
export function LeafMark({ className }: { className?: string }) {
  return (
    <svg viewBox="-2 -12 64 24" aria-hidden className={cn('inline-block h-2.5 w-5 shrink-0', className)}>
      <path d={LEAF} transform="rotate(-24 30 0)" fill="currentColor" />
      <path d="M2 0 L56 0" transform="rotate(-24 30 0)" stroke="white" strokeOpacity="0.55" strokeWidth="2" />
    </svg>
  );
}

const SPRIG = [
  { x: 79, y: 222, a: -38, s: 1 },
  { x: 78, y: 194, a: -142, s: 0.95 },
  { x: 76, y: 164, a: -32, s: 0.9 },
  { x: 75, y: 136, a: -148, s: 0.85 },
  { x: 73, y: 106, a: -36, s: 0.76 },
  { x: 72, y: 80, a: -144, s: 0.68 },
  { x: 71, y: 52, a: -48, s: 0.58 },
  { x: 70, y: 30, a: -132, s: 0.5 },
  { x: 70, y: 14, a: -90, s: 0.42 },
];

/**
 * A slender sprig of green leaves that sways slowly in the corner of a
 * section. Decorative only; give each copy on a page its own `id`.
 */
export function LeafSprig({ id = 'sprig', className, flip }: { id?: string; className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 160 260" aria-hidden className={cn('leaf-sway pointer-events-none', flip && '-scale-x-100', className)}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2b7f3d" />
          <stop offset="1" stopColor="#62c25a" />
        </linearGradient>
      </defs>
      <path d="M80 258 C78 200 82 130 76 60 C74 40 72 24 70 8" fill="none" stroke="#2f7f43" strokeWidth="2.2" strokeLinecap="round" />
      {SPRIG.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.a}) scale(${l.s})`}>
          <path d={LEAF} fill={`url(#${id}-g)`} />
          <path d="M3 0 L54 0" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.6" />
        </g>
      ))}
    </svg>
  );
}
