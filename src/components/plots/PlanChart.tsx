import { plotLabel as plotName } from '@/lib/layouts/types';
import type { KeyboardEvent } from 'react';
import { cn } from '@/lib/utils/cn';
import { insetPoly, sqft, vertexCentre, type LayoutPlot, type PlotStatus, type Pt, type SiteLayout } from '@/lib/layouts';

/* ==================================================================
   PLAN-CHART - the layout drawn to scale as a plot chart, for layouts
   whose plots don't line up in two columns (e.g. Kangai Nagar).
   Plan metres are the SVG units; north is up.
   themes: dark (3D picker page), light (admin), mini / ghost (decoration)
   ================================================================== */

type Theme = 'dark' | 'light' | 'mini' | 'ghost' | 'gold';

const MARGIN = { left: 17, right: 5, top: 6, bottom: 15 };

const PLOT_FILL: Record<Theme, Record<PlotStatus | 'selected', string>> = {
  dark: {
    available: 'fill-[#eaf2f9] group-hover:fill-white',
    selected: 'fill-gold-500',
    reserved: 'fill-[#5f6f86]',
    sold: 'fill-[#3a4559]',
  },
  light: {
    available: 'fill-[#eaf2f9] group-hover:fill-[#fbf6ea]',
    selected: 'fill-[#eaf2f9]',
    reserved: 'fill-amber-200',
    sold: 'fill-slate-600',
  },
  mini: { available: 'fill-ivory-100/80', selected: 'fill-gold-400', reserved: 'fill-ivory-100/80', sold: 'fill-ivory-100/80' },
  ghost: { available: 'fill-ivory-100/15', selected: 'fill-ivory-100/15', reserved: 'fill-ivory-100/15', sold: 'fill-ivory-100/15' },
  gold: { available: 'fill-gold-300/[0.07]', selected: 'fill-gold-300/[0.07]', reserved: 'fill-gold-300/[0.07]', sold: 'fill-gold-300/[0.07]' },
};

const COLORS: Record<Theme, { site: string; edge: string; road: string; roadEdge: string; text: string; around: string; area: string }> = {
  dark: { site: '#0e1c33', edge: 'rgba(249,197,31,0.75)', road: '#1b2638', roadEdge: 'rgba(249,197,31,0.35)', text: 'rgba(249,197,31,0.75)', around: '#141d2c', area: 'rgba(79,122,85,0.12)' },
  light: { site: '#fffdf8', edge: 'rgba(13,40,68,0.45)', road: '#e6e1d5', roadEdge: 'rgba(13,40,68,0.18)', text: 'rgba(13,40,68,0.55)', around: '#efebe2', area: 'rgba(79,122,85,0.1)' },
  mini: { site: 'transparent', edge: 'rgba(249,197,31,0.5)', road: 'transparent', roadEdge: 'transparent', text: 'transparent', around: 'transparent', area: 'transparent' },
  ghost: { site: 'transparent', edge: 'rgba(234,242,249,0.12)', road: 'transparent', roadEdge: 'transparent', text: 'transparent', around: 'transparent', area: 'transparent' },
  gold: { site: 'rgba(249,197,31,0.05)', edge: '#f9c51f', road: 'rgba(7,26,48,0.55)', roadEdge: 'transparent', text: 'transparent', around: 'transparent', area: 'transparent' },
};

const pts = (poly: Pt[]) => poly.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

function bbox(poly: Pt[]) {
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

export function PlanChart({
  layout,
  status,
  selected = [],
  onPick,
  names,
  theme = 'dark',
  bold = false,
  className,
}: {
  /** gold theme at a small size: thicker lines */
  bold?: boolean;
  layout: SiteLayout;
  status?: Record<number, PlotStatus>;
  selected?: number[];
  onPick?: (no: number) => void;
  /** Admin: who a reserved or booked plot is for. */
  names?: Record<number, string | undefined>;
  theme?: Theme;
  className?: string;
}) {
  const c = COLORS[theme];
  const deco = theme === 'mini' || theme === 'ghost' || theme === 'gold';
  const gold = theme === 'gold';
  const site = bbox(layout.boundary);
  const view = { x: site.x0 - MARGIN.left, y: site.y0 - MARGIN.top, w: site.x1 - site.x0 + MARGIN.left + MARGIN.right, h: site.y1 - site.y0 + MARGIN.top + MARGIN.bottom };
  const inView = (p: Pt) => p[0] > view.x && p[0] < view.x + view.w && p[1] > view.y && p[1] < view.y + view.h;

  // the entrance: middle of the gate, just outside the site
  const [ga, gb] = layout.gate;
  const glen = Math.hypot(gb[0] - ga[0], gb[1] - ga[1]) || 1;
  const gn: Pt = [(gb[1] - ga[1]) / glen, -(gb[0] - ga[0]) / glen];
  const gate: Pt = [(ga[0] + gb[0]) / 2 + gn[0] * 6.5, (ga[1] + gb[1]) / 2 + gn[1] * 6.5];

  // on the admin (light) chart a picked plot keeps its status colour and gets a gold ring
  const plotState = (no: number): PlotStatus | 'selected' =>
    selected.includes(no) && theme !== 'light' ? 'selected' : status?.[no] ?? 'available';

  const key = (no: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPick?.(no);
    }
  };

  const plotLabel = (p: LayoutPlot) => {
    const s = plotState(p.no);
    const b = bbox(p.poly);
    const [cx, cy] = vertexCentre(p.poly);
    const dark = s === 'sold' || (s === 'reserved' && theme === 'dark');
    const fill = theme === 'light' ? (s === 'sold' ? '#fff' : '#0d2844') : dark ? 'rgba(234,242,249,0.6)' : '#0d2844';
    const small = Math.min(b.x1 - b.x0, b.y1 - b.y0) < 12;
    // shallow plots (9 and 10 at Kangai Nagar): lift the number so the area fits under it
    const lift = b.y1 - b.y0 < 13 ? 1.3 : 0.6;
    const below = b.y1 - b.y0 < 13 ? 2.3 : 3.1;
    const who = names?.[p.no];
    return (
      <g pointerEvents="none">
        <text x={cx} y={cy - (deco ? 0 : lift)} textAnchor="middle" dominantBaseline="middle" fontSize={small ? 3.2 : 3.6} fontWeight={700} fill={fill} textDecoration={s === 'sold' && theme === 'dark' ? 'line-through' : undefined}>
          {plotName(p)}
        </text>
        {!deco &&
          (who || s === 'sold' || s === 'reserved' ? (
            <text x={cx} y={cy + below} textAnchor="middle" dominantBaseline="middle" fontSize={1.45} fontWeight={500} fill={fill} opacity={0.8} className={who ? undefined : 'max-sm:hidden'}>
              {who ? (who.length > 9 ? `${who.slice(0, 8)}…` : who) : s === 'sold' ? 'Booked' : 'Reserved'}
            </text>
          ) : (
            <text x={cx} y={cy + below} textAnchor="middle" fontSize={1.5} fontWeight={500} fill={fill} opacity={0.72} className="max-sm:hidden">
              <tspan x={cx} dy={0}>
                {sqft(p.areaSqm).toLocaleString('en-IN')}
              </tspan>
              <tspan x={cx} dy={1.7} fontSize={1.2}>
                sq ft
              </tspan>
            </text>
          ))}
      </g>
    );
  };

  return (
    <svg
      viewBox={`${view.x.toFixed(2)} ${view.y.toFixed(2)} ${view.w.toFixed(2)} ${view.h.toFixed(2)}`}
      className={cn('block h-auto w-full select-none', className)}
      role={onPick ? 'group' : 'img'}
      aria-label={`${layout.projectName} layout plan, ${layout.plots.filter((p) => p.kind !== 'shop').length} plots. North is at the top.`}
      fontFamily="inherit"
    >
      {!deco && (
        <>
          {/* neighbouring areas and existing roads */}
          {layout.surroundings?.areas.map((a) => (
            <polygon key={a.key} points={pts(a.poly)} fill={c.area} />
          ))}
          {layout.surroundings?.roads.map((r) => (
            <polygon key={r.key} points={pts(r.poly)} fill={c.around} stroke={c.roadEdge} strokeWidth={0.15} />
          ))}
          {layout.surroundings?.areas.map((a) => {
            const b = bbox(a.poly);
            const x = (Math.max(b.x0, view.x) + Math.min(b.x1, view.x + view.w)) / 2;
            const y = (Math.max(b.y0, view.y) + Math.min(b.y1, view.y + view.h)) / 2;
            return inView([x, y]) ? (
              <text key={a.key} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={1.5} fontWeight={600} letterSpacing={0.3} fill={c.text} opacity={0.6}>
                {a.label.toUpperCase()}
              </text>
            ) : null;
          })}
        </>
      )}

      {/* site */}
      <polygon points={pts(layout.boundary)} fill={c.site} stroke={c.edge} strokeWidth={gold ? (bold ? 1.2 : 0.7) : deco ? 0.5 : 0.3} />

      {(!deco || gold) &&
        layout.roads.map((r) => (
          <g key={r.key}>
            <polygon points={pts(r.poly)} fill={c.road} stroke={c.roadEdge} strokeWidth={0.12} />
            {r.centreline && (
              <polyline points={pts(r.centreline)} fill="none" stroke={c.text} strokeWidth={0.12} strokeDasharray="1.2 1.1" opacity={0.6} />
            )}
          </g>
        ))}
      {/* park, shop and reserved site */}
      {!deco &&
        layout.reserved.map((a) => {
          const xs = a.poly.map((p) => p[0]);
          const ys = a.poly.map((p) => p[1]);
          const x = (Math.min(...xs) + Math.max(...xs)) / 2;
          const y = (Math.min(...ys) + Math.max(...ys)) / 2;
          const fill = a.key === 'park' ? 'rgba(63,125,58,0.55)' : a.key === 'shop' ? 'rgba(201,138,90,0.55)' : 'rgba(93,78,106,0.55)';
          return (
            <g key={a.key} pointerEvents="none">
              <polygon points={pts(a.poly)} fill={fill} stroke={c.roadEdge} strokeWidth={0.12} />
              <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={a.key === 'park' ? 2.6 : 1.5} fontWeight={700} letterSpacing={0.3} fill={theme === 'light' ? '#0d2844' : 'rgba(255,255,255,0.85)'}>
                {a.label.toUpperCase()}
              </text>
            </g>
          );
        })}
      {!deco &&
        layout.roads
          .filter((r) => r.tag)
          .map((r) => {
            const [x, y] = r.tag!.at;
            return (
              <text
                key={r.key}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={1.6}
                fontWeight={600}
                letterSpacing={0.4}
                fill={c.text}
                transform={r.tag!.dir === 'ns' ? `rotate(-90 ${x} ${y})` : undefined}
                paintOrder="stroke"
                stroke={c.road}
                strokeWidth={0.5}
              >
                {r.label.toUpperCase()}
              </text>
            );
          })}

      {/* plots (the ghost plan breathes as one group: one animation instead of one per plot) */}
      <g className={theme === 'ghost' ? 'animate-pulse' : undefined}>
      {layout.plots.map((p) => {
        const s = plotState(p.no);
        const interactive = Boolean(onPick) && (s === 'available' || s === 'selected' || theme === 'light');
        const pulse = theme === 'mini' && p.no % 7 === 3;
        const goldStroke = gold ? { stroke: '#f9c51f', strokeOpacity: 0.9, strokeWidth: bold ? 0.6 : 0.32 } : null;
        return (
          <g
            key={p.no}
            className={cn('group outline-none', interactive && 'cursor-pointer', !interactive && onPick && theme === 'dark' && 'cursor-not-allowed')}
            onClick={onPick ? () => onPick(p.no) : undefined}
            onKeyDown={onPick ? key(p.no) : undefined}
            tabIndex={onPick ? 0 : undefined}
            role={onPick ? 'button' : undefined}
            aria-pressed={onPick ? selected.includes(p.no) : undefined}
            aria-label={onPick ? `Plot ${p.no}, ${s === 'selected' ? 'selected' : s === 'sold' ? 'booked' : s}, ${p.size}` : undefined}
          >
            <polygon
              points={pts(insetPoly(p.poly, gold ? 0.25 : deco ? 0.6 : 0.32))}
              className={cn(
                'transition-[fill] duration-200',
                PLOT_FILL[theme][theme === 'mini' && p.no % 7 === 3 ? 'selected' : s],
                pulse && 'animate-pulse',
                'group-focus-visible:stroke-gold-400'
              )}
              stroke={theme === 'light' && selected.includes(p.no) ? '#f9c51f' : s === 'selected' ? '#fff3d0' : 'transparent'}
              strokeWidth={theme === 'light' && selected.includes(p.no) ? 0.8 : s === 'selected' ? 0.55 : 0.4}
              strokeLinejoin="round"
              style={s === 'selected' && theme === 'dark' ? { filter: 'drop-shadow(0 0 1.2px rgba(249,197,31,0.9))' } : undefined}
              {...goldStroke}
            />
            {!deco && plotLabel(p)}
          </g>
        );
      })}
      </g>

      {!deco && (
        <>
          {/* entrance */}
          <g transform={`translate(${gate[0].toFixed(2)} ${gate[1].toFixed(2)})`}>
            <rect x={-6.4} y={-1.6} width={12.8} height={3.2} rx={1.6} fill={theme === 'dark' ? 'rgba(249,197,31,0.18)' : 'rgba(249,197,31,0.22)'} stroke="rgba(249,197,31,0.7)" strokeWidth={0.15} />
            <text textAnchor="middle" dominantBaseline="middle" y={0.1} fontSize={1.5} fontWeight={700} letterSpacing={0.35} fill={theme === 'dark' ? '#f9c51f' : '#7a5900'}>
              ENTRANCE
            </text>
          </g>
          {/* north arrow */}
          <g transform={`translate(${(view.x + view.w - 3.2).toFixed(2)} ${(view.y + 3.4).toFixed(2)})`} fill={c.text}>
            <path d="M0 -2.4 L1.2 1.2 L0 0.4 L-1.2 1.2 Z" />
            <text y={3.4} textAnchor="middle" dominantBaseline="middle" fontSize={1.5} fontWeight={700}>
              N
            </text>
          </g>
        </>
      )}
    </svg>
  );
}
