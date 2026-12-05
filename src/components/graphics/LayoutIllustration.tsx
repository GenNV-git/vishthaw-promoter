import { cn } from '@/lib/utils/cn';

/**
 * LAYOUT-ILLUSTRATION - a drawn villa-plot layout in the brand colours:
 * black-top roads with moving traffic, plots (a few marked in yellow),
 * a central park, street lights and the blue entrance arch. Pure SVG,
 * no photos, used as a hero/feature graphic. Illustration only.
 */
const COLS = [40, 108, 176, 336, 404, 472];
const ROWS = [40, 172, 304];

export function LayoutIllustration({ className, tilt = true }: { className?: string; tilt?: boolean }) {
  return (
    <div className={cn('relative', className)}>
      <div className={cn(tilt && '[transform:perspective(1400px)_rotateX(38deg)_rotateZ(-20deg)]', 'transition-transform duration-700')}>
        <svg viewBox="0 0 600 460" className="h-auto w-full drop-shadow-[0_40px_40px_rgba(13,40,68,0.25)]" aria-hidden>
          <defs>
            <linearGradient id="li-ground" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#E9F5E6" />
              <stop offset="1" stopColor="#D5EBD0" />
            </linearGradient>
            <linearGradient id="li-plot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#F7F4EE" />
            </linearGradient>
          </defs>

          {/* ground */}
          <rect x="6" y="6" width="588" height="448" rx="26" fill="url(#li-ground)" stroke="#BFDDB6" strokeWidth="2" />

          {/* roads */}
          <g fill="#3A4A60">
            <rect x="256" y="20" width="62" height="440" />
            <rect x="20" y="138" width="560" height="26" />
            <rect x="20" y="270" width="560" height="26" />
          </g>
          {/* centre lines, moving */}
          <g stroke="#F9C51F" strokeWidth="2" fill="none" className="anim-road">
            <path d="M287 24 V456" />
            <path d="M24 151 H576" />
            <path d="M24 283 H576" />
          </g>

          {/* plots */}
          {ROWS.map((y, r) =>
            COLS.map((x, c) => {
              const park = r === 1 && c >= 3;
              if (park) return null;
              const marked = (r + c) % 4 === 1;
              return (
                <g key={`${r}-${c}`}>
                  <rect x={x} y={y} width="60" height="92" rx="5" fill={marked ? '#FDE28F' : 'url(#li-plot)'} stroke={marked ? '#E0A800' : '#CFC5B3'} strokeWidth="1.5" />
                  <rect x={x + 4} y={y + 4} width="52" height="84" rx="3" fill="none" stroke={marked ? '#E0A800' : '#E5DED1'} strokeDasharray="3 3" />
                </g>
              );
            })
          )}

          {/* park with trees */}
          <rect x="336" y="172" width="196" height="92" rx="14" fill="#BFE3B4" stroke="#8CC57E" strokeWidth="1.5" />
          <path d="M360 218 q30 -24 60 0 t60 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          {[[364, 196], [398, 236], [440, 196], [478, 236], [508, 200]].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="13" fill="#4F9A4A" />
              <circle cx={x - 4} cy={y - 4} r="6" fill="#6FBF66" />
            </g>
          ))}

          {/* street lights */}
          {[60, 140, 210, 360, 440, 520].map((x) => (
            <g key={x}>
              <circle cx={x} cy="134" r="4" fill="#F9C51F" />
              <circle cx={x} cy="134" r="9" fill="#F9C51F" opacity=".25" />
              <circle cx={x} cy="300" r="4" fill="#F9C51F" />
              <circle cx={x} cy="300" r="9" fill="#F9C51F" opacity=".25" />
            </g>
          ))}

          {/* entrance arch */}
          <g>
            <rect x="244" y="418" width="10" height="36" fill="#0D2844" />
            <rect x="320" y="418" width="10" height="36" fill="#0D2844" />
            <rect x="238" y="406" width="98" height="18" rx="4" fill="#0D2844" />
            <path d="M279 410 L287 420 L295 410" fill="none" stroke="#F9C51F" strokeWidth="3" strokeLinejoin="round" />
          </g>

          {/* cars */}
          <g>
            <rect x="-9" y="-5" width="18" height="10" rx="3" fill="#fff" stroke="#0D2844" strokeWidth="1">
              <animateMotion dur="9s" repeatCount="indefinite" path="M24 145 H576" />
            </rect>
            <rect x="-5" y="-9" width="10" height="18" rx="3" fill="#F9C51F" stroke="#0D2844" strokeWidth="1">
              <animateMotion dur="7s" repeatCount="indefinite" path="M300 456 V24" />
            </rect>
          </g>
        </svg>
      </div>

      {/* location pin over one plot */}
      <div className="pointer-events-none absolute left-[25%] top-[6%] anim-float">
        <svg viewBox="0 0 48 64" className="h-14 w-10 drop-shadow-[0_10px_10px_rgba(13,40,68,0.35)] sm:h-16 sm:w-12" aria-hidden>
          <path d="M24 62 C 12 46, 4 38, 4 24 a20 20 0 1 1 40 0 c0 14 -8 22 -20 38z" fill="#0D2844" />
          <circle cx="24" cy="24" r="11" fill="#fff" />
          <path d="M18 19 L24 29 L30 19" fill="none" stroke="#F9C51F" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
