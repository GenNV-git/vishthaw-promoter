import { cn } from '@/lib/utils/cn';

/**
 * ROUTE-MAP - an illustrated (not to scale) strip map of GST Road from
 * Chennai down to Chengalpattu, with Green Paradise pinned near the
 * Paranur toll gate. The road draws itself when it scrolls into view
 * (parent gets .is-in from RevealObserver) and traffic dashes move along it.
 * Drive times are the ones printed in the Green Paradise brochure.
 */
// x = where GST Road passes at that height (measured from the path below)
const STOPS = [
  { x: 307, y: 70, label: 'Chennai', side: 'r' as const, big: true },
  { x: 285, y: 160, label: 'Tambaram', side: 'l' as const },
  { x: 286, y: 240, label: 'Kilambakkam bus terminus', side: 'r' as const },
  { x: 319, y: 320, label: 'SRM University, Kattankulathur', note: '22 min', side: 'l' as const },
  { x: 322, y: 395, label: 'Maraimalai Nagar', note: '22 min', side: 'r' as const },
  { x: 289, y: 470, label: 'Mahindra World City', note: '20 min', side: 'l' as const },
  { x: 283, y: 650, label: 'Chengalpattu Medical College', note: '18 min', side: 'l' as const },
  { x: 321, y: 700, label: 'Chengalpattu Junction', side: 'l' as const },
];

// GST Road: a gentle S from top-centre to bottom-centre
const ROAD = 'M300 20 C 330 110, 250 170, 290 250 S 340 380, 300 450 S 250 560, 300 640 S 320 720, 300 760';

export function RouteMap({ className }: { className?: string }) {
  return (
    <div className={cn('reveal-group relative', className)}>
      <svg viewBox="0 0 600 780" className="h-auto w-full" role="img" aria-labelledby="route-title route-desc">
        <title id="route-title">Route from Chennai to Green Paradise along GST Road</title>
        <desc id="route-desc">
          Illustrated map, not to scale: GST Road runs south from Chennai past Tambaram, Kilambakkam, SRM University,
          Maraimalai Nagar and Mahindra World City to Green Paradise near the Paranur toll gate, just before Chengalpattu.
        </desc>
        <defs>
          <linearGradient id="rm-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F7F4EE" />
            <stop offset="1" stopColor="#EFEAE0" />
          </linearGradient>
          <filter id="rm-shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#0D2844" floodOpacity=".18" />
          </filter>
        </defs>

        <rect x="0" y="0" width="600" height="780" rx="28" fill="url(#rm-land)" />
        {/* soft green patches and a lake, for a sense of place */}
        <ellipse cx="110" cy="540" rx="80" ry="46" fill="#DDF0D8" />
        <ellipse cx="500" cy="210" rx="70" ry="40" fill="#DDF0D8" />
        <path d="M455 560 q40 -30 85 -5 q25 30 -10 55 q-50 20 -80 -10 q-15 -20 5 -40z" fill="#E2DACB" />

        {/* railway line, dashed, running beside the highway */}
        <path d={ROAD} transform="translate(-46 0)" fill="none" stroke="#B8AE9C" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
        <path d={ROAD} transform="translate(-46 0)" fill="none" stroke="#B8AE9C" strokeWidth="1" opacity=".6" />

        {/* the highway */}
        <path d={ROAD} fill="none" stroke="#2A3B52" strokeWidth="26" strokeLinecap="round" className="draw-path" style={{ ['--len' as string]: 900 }} />
        <path d={ROAD} fill="none" stroke="#F9C51F" strokeWidth="2.5" strokeLinecap="round" className="anim-road" />
        <text x="350" y="262" fontSize="13" fontWeight="700" fill="#2A3B52" transform="rotate(72 350 262)" fontFamily="var(--font-body)" letterSpacing="2">
          GST ROAD
        </text>

        {/* stops */}
        {STOPS.map((s) => {
          const x = s.x;
          const lx = s.side === 'r' ? x + 42 : x - 42;
          return (
            <g key={s.label}>
              <circle cx={x} cy={s.y} r={s.big ? 9 : 6} fill="#fff" stroke="#0D2844" strokeWidth="3" />
              <line x1={s.side === 'r' ? x + 12 : x - 12} y1={s.y} x2={s.side === 'r' ? lx - 6 : lx + 6} y2={s.y} stroke="#0D2844" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="3 3" />
              <text
                x={lx}
                y={s.y + (s.note ? -2 : 5)}
                textAnchor={s.side === 'r' ? 'start' : 'end'}
                fontSize={s.big ? 19 : 15}
                fontWeight={s.big ? 700 : 600}
                fill="#0D2844"
                fontFamily="var(--font-body)"
              >
                {s.label}
              </text>
              {s.note && (
                <text x={lx} y={s.y + 16} textAnchor={s.side === 'r' ? 'start' : 'end'} fontSize="13" fontWeight="600" fill="#0D2844" fontFamily="var(--font-body)">
                  {s.note}
                </text>
              )}
            </g>
          );
        })}

        {/* Paranur toll gate */}
        <g>
          <rect x="237" y="527" width="60" height="10" rx="3" fill="#F9C51F" />
          <text x="225" y="537" textAnchor="end" fontSize="13" fontWeight="600" fill="#0D2844" fontFamily="var(--font-body)">
            Paranur toll gate
          </text>
        </g>

        {/* Green Paradise pin, just off the highway */}
        <g filter="url(#rm-shadow)">
          <circle cx="430" cy="548" r="30" fill="#0D2844" opacity=".16" className="anim-pulse-ring" />
          <line x1="282" y1="552" x2="405" y2="552" stroke="#0D2844" strokeWidth="4" strokeLinecap="round" />
          <path d="M430 586 C 412 562, 402 552, 402 536 a28 28 0 1 1 56 0 c0 16 -10 26 -28 50z" fill="#0D2844" />
          <circle cx="430" cy="536" r="15" fill="#fff" />
          <path d="M422 530 L430 543 L438 530" fill="none" stroke="#F9C51F" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <g>
          <rect x="370" y="596" width="200" height="54" rx="12" fill="#0D2844" />
          <text x="470" y="619" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff" fontFamily="var(--font-body)">
            Green Paradise
          </text>
          <text x="470" y="638" textAnchor="middle" fontSize="12" fill="#FDE28F" fontFamily="var(--font-body)">
            Thimmavaram, Chengalpattu
          </text>
        </g>

        <text x="24" y="760" fontSize="11" fill="#6E7684" fontFamily="var(--font-body)">
          Illustration, not to scale
        </text>
      </svg>
    </div>
  );
}
