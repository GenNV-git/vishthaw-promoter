import { cn } from '@/lib/utils/cn';
import { GPL_PATHS as P } from './green-paradise-logo-paths';

type Stops = [number, string][];
const TONES: Record<'brand' | 'light', { vish: Stops; star: string; leafL: Stops; leafR: Stops; word: Stops; gold: Stops }> = {
  /** The logo's own colours, for white or light backgrounds. */
  brand: {
    vish: [[0, '#153c2f'], [0.25, '#1f4c36'], [0.38, '#27633d'], [0.5, '#318247'], [0.62, '#3a9d4b'], [0.78, '#43b051'], [1, '#4ab656']],
    star: '#1d4a34',
    leafL: [[0, '#143d2e'], [1, '#2b6239']],
    leafR: [[0, '#2b7f3d'], [0.6, '#4fae4f'], [1, '#62c25a']],
    word: [[0, '#163a2e'], [0.5, '#1d4f3c'], [1, '#275a45']],
    gold: [[0, '#b8924c'], [0.5, '#d6b674'], [1, '#b8924c']],
  },
  /** Light version for navy or photo backgrounds. */
  light: {
    vish: [[0, '#e3f6e6'], [0.5, '#a8e5b0'], [1, '#6fd37f']],
    star: '#f3dc96',
    leafL: [[0, '#8fd69a'], [1, '#47a965']],
    leafR: [[0, '#58c46a'], [1, '#b9f0a3']],
    word: [[0, '#ffffff'], [1, '#e4f5e8']],
    gold: [[0, '#c9a55d'], [0.5, '#f1d78f'], [1, '#c9a55d']],
  },
};

function Grad({ id, stops, x1, y1, x2, y2 }: { id: string; stops: Stops; x1: number; y1: number; x2: number; y2: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
}

/**
 * The Vishthaw Green Paradise logo as a sharp vector (traced from the
 * project's Instagram logo), so it stays crisp at any size.
 *
 * `animated` plays a short intro when it comes into view: the gold frame
 * draws itself, the two leaves sprout, "Green Paradise" is written in from
 * the left and VISHTHAW drops into place, then a soft light sweeps across
 * every few seconds and the star twinkles. Reduced-motion settings show the
 * finished logo straight away.
 *
 * Give each copy on a page its own `id` so the gradients don't clash.
 */
export function GreenParadiseLogo({
  id = 'gpl',
  tone = 'brand',
  animated = false,
  className,
  title = 'Vishthaw Green Paradise',
}: {
  id?: string;
  tone?: 'brand' | 'light';
  animated?: boolean;
  className?: string;
  title?: string;
}) {
  const t = TONES[tone];
  const g = (n: string) => `${id}-${n}`;
  const url = (n: string) => `url(#${g(n)})`;
  return (
    <svg
      viewBox="0 8 728 160"
      role="img"
      aria-label={title}
      className={cn('gpl block h-auto w-full overflow-visible', animated && 'gpl-anim', className)}
    >
      <defs>
        <Grad id={g('vish')} stops={t.vish} x1={238} y1={0} x2={490} y2={0} />
        <Grad id={g('leafL')} stops={t.leafL} x1={18} y1={76} x2={60} y2={146} />
        <Grad id={g('leafR')} stops={t.leafR} x1={60} y1={146} x2={106} y2={78} />
        <Grad id={g('word')} stops={t.word} x1={105} y1={0} x2={707} y2={0} />
        <Grad id={g('gold')} stops={t.gold} x1={0} y1={0} x2={728} y2={0} />
        {animated && (
          <>
            <linearGradient id={g('shine')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity={tone === 'light' ? 0.55 : 0.7} />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <clipPath id={g('clip')}>
              <use href={`#${g('p-word')}`} />
              <use href={`#${g('p-vish')}`} />
              <use href={`#${g('p-leafL')}`} />
              <use href={`#${g('p-leafR')}`} />
            </clipPath>
          </>
        )}
      </defs>

      <g fill="none" stroke={url('gold')} strokeWidth="3.5">
        <path className="gpl-frame" pathLength={1} d="M232.5 43.75H6.25V161.6H363.4" />
        <path className="gpl-frame" pathLength={1} d="M495 43.75H720.6V161.6H363.4" />
      </g>
      <path id={g('p-leafL')} className="gpl-leaf gpl-leaf-l" fill={url('leafL')} d={P.leafL} />
      <path id={g('p-leafR')} className="gpl-leaf gpl-leaf-r" fill={url('leafR')} d={P.leafR} />
      <g className="gpl-vish">
        <path id={g('p-vish')} fill={url('vish')} d={P.vish} />
        <path className="gpl-star" fill={t.star} d={P.star} />
      </g>
      <path id={g('p-word')} className="gpl-word" fill={url('word')} d={P.word} />
      {animated && (
        <g clipPath={url('clip')} aria-hidden>
          <rect className="gpl-shine" x="-170" y="8" width="150" height="160" fill={url('shine')} />
        </g>
      )}
    </svg>
  );
}
