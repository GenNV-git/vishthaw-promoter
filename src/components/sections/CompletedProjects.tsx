'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, Home, LandPlot } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { ProjectCover } from '@/components/graphics/ProjectCover';
import { COMPLETED_PROJECTS, STATS } from '@/lib/company';
import { cn } from '@/lib/utils/cn';

const TABS = [
  { k: 'all', label: 'All projects' },
  { k: 'Plots', label: 'Plot layouts' },
  { k: 'Villas', label: 'Villa projects' },
] as const;

/**
 * COMPLETED-PROJECTS - every completed Vishthaw project from the previous
 * website, newest first, with a drawn cover, year, area, units and status.
 * Filter by type; shows `initial` cards until "Show all" is pressed.
 */
export function CompletedProjects({ initial = 8, tone = 'white' }: { initial?: number; tone?: 'white' | 'light' }) {
  const [tab, setTab] = useState<(typeof TABS)[number]['k']>('all');
  const [all, setAll] = useState(false);
  const list = useMemo(
    () => [...COMPLETED_PROJECTS].filter((p) => tab === 'all' || p.type === tab).sort((a, b) => b.year - a.year || a.name.localeCompare(b.name)),
    [tab]
  );
  const shown = all ? list : list.slice(0, initial);
  // Phones show at most six cards before "Show all", so the page stays short.
  const phoneInitial = Math.min(initial, 6);

  return (
    <section id="completed" className={cn('relative overflow-hidden py-20 md:py-28', tone === 'light' ? 'bg-ivory-100' : 'bg-white')}>
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            eyebrow="Completed projects"
            title="33+ projects delivered since 2008"
            text="A selection of the layouts we have planned, approved and handed over to families who now live and build there."
          />
          <dl data-reveal="up" className="grid shrink-0 grid-cols-3 gap-6 rounded-[20px] bg-sand-100 px-6 py-5 text-center">
            {[
              { v: `${STATS[1].value}+`, k: 'Projects' },
              { v: `${STATS[0].value}+`, k: 'Years' },
              { v: `${STATS[3].value} ac`, k: 'Largest project' },
            ].map((x) => (
              <div key={x.k}>
                <dd className="font-display text-3xl font-semibold leading-none text-navy-900">{x.v}</dd>
                <dt className="mt-1.5 text-xs text-charcoal-700">{x.k}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div role="tablist" aria-label="Filter completed projects" className="mt-10 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const n = t.k === 'all' ? COMPLETED_PROJECTS.length : COMPLETED_PROJECTS.filter((p) => p.type === t.k).length;
            return (
              <button
                key={t.k}
                type="button"
                role="tab"
                aria-selected={tab === t.k}
                onClick={() => {
                  setTab(t.k);
                  setAll(false);
                }}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-[13px] font-semibold transition-all duration-300 sm:px-4 sm:py-2.5 sm:text-sm',
                  tab === t.k ? 'border-navy-900 bg-navy-900 text-white shadow-[0_10px_20px_-12px_rgba(13,40,68,0.9)]' : 'border-navy-900/15 bg-white text-navy-900 hover:border-navy-900/40'
                )}
              >
                {t.label}
                <span className={cn('rounded-md px-1.5 text-xs', tab === t.k ? 'bg-white/20' : 'bg-sand-100')}>{n}</span>
              </button>
            );
          })}
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {shown.map((p, i) => (
            <li
              key={`${p.name}-${p.year}`}
              className={cn(
                !all && i >= phoneInitial && 'hidden sm:block',
                'group animate-[vs-rise_0.6s_var(--ease-premium)_both] overflow-hidden rounded-2xl border border-navy-900/10 bg-white shadow-[0_16px_36px_-28px_rgba(13,40,68,0.7)] transition-all duration-500 ease-premium hover:-translate-y-1 hover:shadow-[0_26px_46px_-28px_rgba(13,40,68,0.6)] sm:rounded-[22px]'
              )}
              style={{ animationDelay: `${(i % 8) * 50}ms` }}
            >
              <div className="relative">
                <ProjectCover name={p.name} year={p.year} className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                <span
                  className={cn(
                    'absolute right-2 top-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[11px]',
                    p.soldOut ? 'bg-gold-500 text-navy-950' : 'bg-white/90 text-navy-900'
                  )}
                >
                  {p.soldOut ? 'Sold out' : <><CheckCircle2 size={12} className="hidden sm:block" /> Completed</>}
                </span>
              </div>
              <div className="p-3.5 sm:p-5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-gold-600 sm:text-xs sm:tracking-[0.14em]">
                  {p.type === 'Plots' ? <LandPlot size={13} /> : <Home size={13} />}
                  {p.type === 'Plots' ? 'Plot layout' : 'Villa project'}
                </p>
                <h3 className="mt-1 font-display text-[15px] font-semibold leading-snug text-navy-900 sm:mt-1.5 sm:text-xl">{p.name}</h3>
                <dl className="mt-3 grid grid-cols-2 divide-x divide-navy-900/10 rounded-lg bg-sand-100/70 py-2 text-center sm:mt-4 sm:rounded-xl sm:py-2.5">
                  <div>
                    <dt className="text-[11px] text-charcoal-500">Area</dt>
                    <dd className="text-[13px] font-semibold text-navy-900 sm:text-sm">{p.acres} ac<span className="hidden sm:inline">res</span></dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-charcoal-500">Units</dt>
                    <dd className="text-[13px] font-semibold text-navy-900 sm:text-sm">{p.units.toLocaleString('en-IN')}</dd>
                  </div>
                </dl>
              </div>
            </li>
          ))}
        </ul>

        {list.length > phoneInitial && (
          <div className={cn('mt-8 flex justify-center sm:mt-10', list.length <= initial && 'sm:hidden')}>
            <button
              type="button"
              onClick={() => setAll((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-brand-600 px-6 py-3 text-[15px] font-semibold text-brand-600 transition-colors hover:bg-brand-600 hover:text-white"
            >
              {all ? 'Show fewer' : `Show all ${list.length} projects`}
              <ChevronDown size={17} className={cn('transition-transform', all && 'rotate-180')} />
            </button>
          </div>
        )}
      </Container>
    </section>
  );
}
