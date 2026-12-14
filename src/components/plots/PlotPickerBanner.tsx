import Link from 'next/link';
import { ArrowUpRight, Box } from 'lucide-react';
import { GridPattern } from '@/components/graphics/GridPattern';
import { isPlot, type SiteLayout } from '@/lib/layouts';
import { PlanChart } from './PlanChart';

/** Invitation to the 3D plot picker, shown on a project's page. */
export function PlotPickerBanner({ projectId, layout }: { projectId: string; layout: SiteLayout }) {
  const cols = layout.chart ? [layout.chart.left, layout.chart.right] : [];
  return (
    <Link
      href={`/projects/${projectId}/plots`}
      className="group relative isolate flex flex-col gap-8 overflow-hidden rounded-[28px] bg-navy-950 p-7 text-ivory-100 shadow-[0_40px_80px_-50px_rgba(13,40,68,0.9)] sm:p-10 md:flex-row md:items-center md:justify-between"
    >
      <GridPattern className="-z-10 text-gold-300/[0.06]" id="ppb-grid" />
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-gold-500/20 blur-[90px]" />
      <div className="max-w-lg">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-gold-500/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-gold-300">
          <Box size={13} /> 3D PLOT PICKER
        </p>
        <h2 className="h-section mt-4">
          Choose your plot <em className="font-normal text-gold-300">in 3D</em>
        </h2>
        <p className="mt-3 leading-relaxed text-ivory-100/70">
          Walk around {layout.projectName}, compare all {layout.plots.filter(isPlot).length} plots by size and facing, and send a booking
          request in a minute.
        </p>
        <span className="mt-7 inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-gold-300 to-gold-600 px-6 py-3 text-sm font-semibold text-navy-950 transition-transform duration-300 group-hover:-translate-y-0.5">
          Open the 3D layout <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:rotate-45" />
        </span>
      </div>

      {/* miniature plot chart */}
      {!layout.chart && (
        <div aria-hidden className="mx-auto w-[300px] max-w-full shrink-0 [transform:perspective(700px)_rotateX(38deg)_rotateZ(-12deg)] transition-transform duration-700 ease-premium group-hover:[transform:perspective(700px)_rotateX(26deg)_rotateZ(-7deg)] md:mx-0">
          <PlanChart layout={layout} theme="mini" />
        </div>
      )}
      <div aria-hidden className="mx-auto flex shrink-0 gap-3 empty:hidden [transform:perspective(700px)_rotateX(32deg)_rotateZ(-10deg)] transition-transform duration-700 ease-premium group-hover:[transform:perspective(700px)_rotateX(22deg)_rotateZ(-6deg)] md:mx-0">
        {cols.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-1">
            {col.map((row, ri) => (
              <div key={ri} className="flex gap-1">
                {row.map((n) => (
                  <span
                    key={n}
                    className={`h-3 rounded-[2px] ${row.length > 1 ? 'w-[27px]' : 'w-[58px]'} ${
                      n % 7 === 3 ? 'animate-pulse bg-gold-400' : 'bg-ivory-100/80'
                    }`}
                  />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Link>
  );
}
