import { cn } from '@/lib/utils/cn';

/**
 * PROJECT-COVER - a drawn cover for a completed layout (no stock photos):
 * a plot plan generated from the project's name, so every card looks a
 * little different, with the year set large. Navy and charcoal palettes with gold marks.
 */
const PALETTES = [
  { a: '#12385F', b: '#071A30', plot: '#ffffff', mark: '#F9C51F' },
  { a: '#1C2B3A', b: '#0B141E', plot: '#F3EFE6', mark: '#FDE28F' },
  { a: '#0D2844', b: '#050F1C', plot: '#ffffff', mark: '#F9C51F' },
  { a: '#2A3B4C', b: '#111B26', plot: '#EEEAE1', mark: '#FBD24F' },
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function ProjectCover({ name, year, className }: { name: string; year?: number | string; className?: string }) {
  const h = hash(name);
  const p = PALETTES[h % PALETTES.length];
  const roadV = 120 + (h % 5) * 30; // vertical road position
  const roadH = 90 + ((h >> 3) % 4) * 20; // horizontal road position
  const id = `pc-${h.toString(36)}`;
  const cols = [20, 62, 104, 146, 188, 230, 272, 314, 356];
  const rows = [18, 58, 98, 138, 178];

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={p.a} />
            <stop offset="1" stopColor={p.b} />
          </linearGradient>
        </defs>
        <rect width="400" height="240" fill={`url(#${id}-bg)`} />
        <g opacity=".22">
          {rows.map((y, r) =>
            cols.map((x, c) => {
              if (Math.abs(x + 18 - roadV) < 30 || Math.abs(y + 16 - roadH) < 26) return null;
              const marked = (hash(`${name}${r}${c}`) % 7) === 0;
              return <rect key={`${r}-${c}`} x={x} y={y} width="36" height="32" rx="3" fill={marked ? p.mark : p.plot} />;
            })
          )}
        </g>
        <rect x={roadV - 14} y="0" width="28" height="240" fill="#000" opacity=".18" />
        <rect x="0" y={roadH - 11} width="400" height="22" fill="#000" opacity=".18" />
        <path d={`M${roadV} 0 V240`} stroke={p.mark} strokeOpacity=".7" strokeWidth="1.5" strokeDasharray="6 6" />
        <path d={`M0 ${roadH} H400`} stroke={p.mark} strokeOpacity=".7" strokeWidth="1.5" strokeDasharray="6 6" />
        {/* the V */}
        <path d="M300 150 L340 210 L380 150" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="10" strokeLinejoin="round" />
      </svg>
      {year && (
        <span className="absolute bottom-2 left-3 font-display text-[28px] font-semibold leading-none text-white/95 drop-shadow sm:bottom-3 sm:left-4 sm:text-5xl">{year}</span>
      )}
    </div>
  );
}
