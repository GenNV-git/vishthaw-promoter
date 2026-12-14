import { cn } from '@/lib/utils/cn';

const vd = (d: number) => ({ ['--d' as string]: `${d}s` });

/* ------------------------------------------------------------------ */
/* Main-door padas on the west wall                                    */
/* ------------------------------------------------------------------ */

/** The nine padas of the west wall, counted from the south-west corner. */
export const WEST_PADAS = [
  { n: 1, name: 'Pitru', kind: 'avoid' },
  { n: 2, name: 'Dauvarika', kind: 'neutral' },
  { n: 3, name: 'Sugriva', kind: 'best' },
  { n: 4, name: 'Pushpadanta', kind: 'best' },
  { n: 5, name: 'Varuna', kind: 'best' },
  { n: 6, name: 'Asura', kind: 'neutral' },
  { n: 7, name: 'Shosha', kind: 'neutral' },
  { n: 8, name: 'Papayakshma', kind: 'neutral' },
  { n: 9, name: 'Roga', kind: 'avoid' },
] as const;

/**
 * Plan of a west-facing plot (north up, road on the left). The west wall is
 * split into nine padas from the south-west corner (bottom) to the north-west
 * (top); Sugriva, Pushpadanta and Varuna glow gold and a door swings open in
 * Pushpadanta.
 */
export function PadaDiagram({ className }: { className?: string }) {
  const top = 30;
  const h = 315;
  const seg = h / 9;
  const wallX = 120;
  const yOf = (n: number) => top + h - n * seg; // top edge of pada n (1 = bottom)
  return (
    <svg viewBox="0 0 480 370" className={className} role="img" aria-label="West wall divided into nine padas; Sugriva, Pushpadanta and Varuna (3rd to 5th from the south-west corner) are the recommended places for the main door">
      {/* road */}
      <rect x="40" y="18" width="56" height="340" rx="6" fill="#0d2a48" />
      <line x1="68" y1="26" x2="68" y2="350" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeDasharray="10 9" />
      <text x="68" y="188" transform="rotate(-90 68 188)" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="3" fill="rgba(255,255,255,0.75)">
        ROAD · WEST
      </text>

      {/* plot / house outline */}
      <rect x={wallX} y={top} width="300" height={h} rx="4" fill="#f7f3ea" stroke="#0d2844" strokeWidth="2" />
      <text x={wallX} y={top - 10} textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.5" fill="#7a5900">NW</text>
      <text x={wallX} y={top + h + 20} textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1.5" fill="#7a5900">SW</text>

      {/* the nine padas */}
      {WEST_PADAS.map((p, i) => {
        const y = yOf(p.n);
        const fill = p.kind === 'best' ? '#f9c51f' : p.kind === 'avoid' ? '#c9584a' : '#b9c3cf';
        return (
          <g key={p.n} className="vg-pop" style={vd(0.15 + i * 0.12)}>
            <rect x={wallX - 9} y={y + 1.5} width="18" height={seg - 3} rx="3" fill={fill} className={p.kind === 'best' ? 'vg-glow' : undefined} />
            <text x={wallX + 44} y={y + seg / 2 + 4} fontSize="13" fontWeight={p.kind === 'best' ? 700 : 500} fill={p.kind === 'best' ? '#0d2844' : '#5b6675'}>
              {p.n} · {p.name}
            </text>
            {p.kind === 'best' && (
              <text x="408" y={y + seg / 2 + 4} textAnchor="end" fontSize="10.5" fontWeight="700" letterSpacing="1" fill="#7a5900">
                RECOMMENDED
              </text>
            )}
            {p.kind === 'avoid' && (
              <text x="408" y={y + seg / 2 + 4} textAnchor="end" fontSize="10.5" fontWeight="700" letterSpacing="1" fill="#b4473a">
                AVOID
              </text>
            )}
          </g>
        );
      })}

      {/* door swinging open in Pushpadanta */}
      <g className="vg-fade" style={vd(1.5)}>
        <path d={`M${wallX + 9} ${yOf(4) + 3} A ${seg - 6} ${seg - 6} 0 0 1 ${wallX + 9 + seg - 6} ${yOf(4) + seg - 3}`} fill="none" stroke="#0d2844" strokeWidth="1.3" strokeDasharray="3 3" />
        <line x1={wallX + 9} y1={yOf(4) + seg - 3} x2={wallX + 9} y2={yOf(4) + 3} stroke="#0d2844" strokeWidth="3" strokeLinecap="round" className="vg-door" style={{ transformOrigin: `${wallX + 9}px ${yOf(4) + seg - 3}px` }} />
      </g>

      {/* north arrow */}
      <g transform="translate(452 66)" className="vg-fade" style={vd(0.4)}>
        <circle r="17" fill="#0d2844" />
        <path d="M0 -11 L6 6 L0 2 L-6 6 Z" fill="#f9c51f" />
        <text y="-22" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0d2844">N</text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Room-by-room zones                                                 */
/* ------------------------------------------------------------------ */

const ZONES = [
  { dir: 'North-west', short: 'NW', rooms: ['Guest room', "Children's room", 'Toilet'], tone: 'bg-[#eef5fa] ring-brand-600/20' },
  { dir: 'North', short: 'N', rooms: ['Living room'], tone: 'bg-emerald-50 ring-emerald-200/70' },
  { dir: 'North-east', short: 'NE', rooms: ['Pooja room', 'Sump / borewell'], tone: 'bg-[#e2edf6] ring-brand-600/25', note: 'Keep light & open' },
  { dir: 'West', short: 'W', rooms: ['Main door', 'Dining', "Children's room"], tone: 'bg-[#fef3d2] ring-gold-500/60', entrance: true },
  { dir: 'Centre', short: 'C', rooms: ['Open centre'], tone: 'bg-white ring-navy-900/10', note: 'Brahmasthan' },
  { dir: 'East', short: 'E', rooms: ['Family room', 'Big windows'], tone: 'bg-[#fef8e4] ring-gold-500/40' },
  { dir: 'South-west', short: 'SW', rooms: ['Master bedroom', 'Overhead tank'], tone: 'bg-stone-100 ring-stone-300/70', note: 'Heaviest zone' },
  { dir: 'South', short: 'S', rooms: ['Staircase', 'Store room'], tone: 'bg-rose-50 ring-rose-200/70' },
  { dir: 'South-east', short: 'SE', rooms: ['Kitchen'], tone: 'bg-orange-50 ring-orange-200/70', note: 'Cook facing east' },
];

/**
 * A west-facing home on a 3 x 3 Vastu grid (north up, entrance on the left).
 * Zones pop in one by one when the section comes into view.
 */
export function ZoneGrid({ className }: { className?: string }) {
  return (
    <figure className={cn('relative', className)} aria-label="Vastu room plan for a west-facing home">
      <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-charcoal-500">
        <span>Plan view</span>
        <span className="inline-flex items-center gap-1.5 text-brand-600">
          <svg viewBox="0 0 12 14" className="h-3.5 w-3" aria-hidden>
            <path d="M6 0 L12 14 L6 10 L0 14 Z" fill="currentColor" />
          </svg>
          North
        </span>
      </div>
      <div className="relative pl-6 sm:pl-8">
        {/* road + entrance on the west side */}
        <div aria-hidden className="absolute inset-y-0 left-0 w-4 rounded-md bg-navy-900 sm:w-5">
          <span className="absolute inset-x-0 top-2 bottom-2 mx-auto w-px border-l border-dashed border-white/50" />
        </div>
        <div className="grid aspect-square grid-cols-3 gap-1.5 rounded-2xl bg-brand-600 p-1.5 shadow-[0_30px_60px_-30px_rgba(16,108,182,0.8)] sm:gap-2 sm:p-2">
          {ZONES.map((z, i) => (
            <div
              key={z.dir}
              className={cn('vg-pop relative flex flex-col rounded-xl p-2 ring-1 sm:p-3', z.tone)}
              style={vd(0.1 + i * 0.12)}
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-charcoal-500 sm:text-[11px]">
                <span className="sm:hidden">{z.short}</span>
                <span className="hidden sm:inline">{z.dir}</span>
              </span>
              <ul className="mt-1 space-y-0.5">
                {z.rooms.map((r) => (
                  <li key={r} className={cn('text-[11px] font-semibold leading-tight text-navy-900 sm:text-sm', r === 'Main door' && 'text-gold-700')}>
                    {r}
                  </li>
                ))}
              </ul>
              {z.note && <span className="mt-auto pt-1 text-[9.5px] font-medium leading-tight text-charcoal-500 sm:text-[11px]">{z.note}</span>}
              {z.entrance && (
                <span aria-hidden className="vg-nudge absolute -left-[22px] top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-gold-500 text-navy-950 shadow-lg sm:-left-[30px] sm:h-8 sm:w-8">
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden>
                    <path d="M2 8h10M8 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <figcaption className="mt-3 text-xs leading-relaxed text-charcoal-500">
        The road and main door are on the west (left). Toilets fit in the west or north-west; keep the north-east and the centre free of toilets,
        staircases and heavy storage.
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Sun path                                                            */
/* ------------------------------------------------------------------ */

/**
 * The sun crossing from east to west over a west-facing house: the back
 * catches the morning light, the front (door side) glows in the evening.
 */
export function SunPath({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 270" className={className} role="img" aria-label="Sun path: morning sun reaches the back of a west-facing house, evening sun reaches its front">
      <defs>
        <linearGradient id="sp-sky" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#deebf5" />
          <stop offset="0.5" stopColor="#eef5fa" />
          <stop offset="1" stopColor="#fde7c7" />
        </linearGradient>
        <radialGradient id="sp-sun" cx="0.4" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="1" stopColor="#f5a742" />
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="600" height="222" rx="18" fill="url(#sp-sky)" />
      <path d="M70 216 A 230 175 0 0 1 530 216" fill="none" stroke="#f9c51f" strokeWidth="1.5" strokeDasharray="5 7" />
      {/* ground */}
      <rect x="0" y="216" width="600" height="54" fill="#0d2844" />
      <text x="40" y="250" fontSize="12" fontWeight="800" letterSpacing="2" fill="rgba(255,255,255,0.8)">EAST</text>
      <text x="560" y="250" textAnchor="end" fontSize="12" fontWeight="800" letterSpacing="2" fill="#f9c51f">WEST</text>

      {/* house: back wall on the east (left), front with door on the west (right) */}
      <g>
        <rect x="245" y="140" width="110" height="76" fill="#ffffff" stroke="#0d2844" strokeWidth="2" />
        <path d="M235 142 L300 104 L365 142 Z" fill="#163a5f" />
        <rect x="333" y="176" width="16" height="40" fill="#f9c51f" />
        <rect x="262" y="160" width="22" height="18" fill="#bcd6ea" />
        <rect x="300" y="160" width="22" height="18" fill="#bcd6ea" />
        <rect x="241" y="140" width="6" height="76" fill="#ffc25e" className="sp-back" />
        <rect x="353" y="140" width="6" height="76" fill="#ff9f43" className="sp-front" />
        <text x="300" y="236" textAnchor="middle" fontSize="11" fontWeight="600" fill="rgba(255,255,255,0.85)">Main door faces west</text>
      </g>

      {/* the sun on a swinging arm around the arc centre */}
      <g className="sp-arm" style={{ transformOrigin: '300px 216px' }}>
        <circle cx="300" cy="41" r="26" fill="#ffc25e" opacity="0.25" />
        <circle cx="300" cy="41" r="17" fill="url(#sp-sun)" />
      </g>

      <text x="22" y="30" fontSize="12" fontWeight="700" fill="#0d2844">Morning</text>
      <text x="22" y="46" fontSize="11" fill="#5b6675">sun on the back garden</text>
      <text x="578" y="30" textAnchor="end" fontSize="12" fontWeight="700" fill="#0d2844">Evening</text>
      <text x="578" y="46" textAnchor="end" fontSize="11" fill="#5b6675">sun on the front sit-out</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Small animated compass (cards)                                      */
/* ------------------------------------------------------------------ */

/** A compass whose needle swings round and settles on west; the dial turns slowly. */
export function VastuCompass({ className }: { className?: string }) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg viewBox="-110 -110 220 220" className={className} role="img" aria-label="Compass pointing west">
      <defs>
        <radialGradient id="vc-face" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#1c4a76" />
          <stop offset="1" stopColor="#071a30" />
        </radialGradient>
      </defs>
      <circle r="104" fill="none" stroke="rgba(249,197,31,0.25)" strokeWidth="1" />
      <circle r="96" fill="url(#vc-face)" stroke="#f9c51f" strokeWidth="2" />
      <g className="vc-dial">
        {ticks.map((t) => (
          <line key={t} x1="0" y1={t % 90 === 0 ? -92 : -92} x2="0" y2={t % 90 === 0 ? -80 : t % 30 === 0 ? -84 : -88} stroke={t % 90 === 0 ? '#f9c51f' : 'rgba(255,255,255,0.35)'} strokeWidth={t % 90 === 0 ? 2.4 : 1} transform={`rotate(${t})`} />
        ))}
      </g>
      <text y="-58" textAnchor="middle" dominantBaseline="middle" fontSize="15" fontWeight="700" fill="rgba(255,255,255,0.8)">N</text>
      <text x="60" textAnchor="middle" dominantBaseline="middle" fontSize="15" fontWeight="700" fill="rgba(255,255,255,0.8)">E</text>
      <text y="60" textAnchor="middle" dominantBaseline="middle" fontSize="15" fontWeight="700" fill="rgba(255,255,255,0.8)">S</text>
      <circle cx="-60" r="17" fill="rgba(249,197,31,0.14)" className="vg-glow" />
      <text x="-60" textAnchor="middle" dominantBaseline="middle" fontSize="20" fontWeight="800" fill="#f9c51f">W</text>
      {/* needle drawn pointing west; the animation swings it in */}
      <g className="vc-needle">
        <path d="M-44 0 L0 -7 L14 0 L0 7 Z" fill="#f9c51f" />
        <path d="M14 0 L44 0" stroke="rgba(255,255,255,0.55)" strokeWidth="3" strokeLinecap="round" />
        <circle r="6" fill="#071a30" stroke="#f9c51f" strokeWidth="2" />
      </g>
    </svg>
  );
}
