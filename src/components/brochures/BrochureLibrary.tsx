'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, Zap, ShieldCheck, Activity, Download } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { GridPattern } from '@/components/graphics/GridPattern';
import { DocStack } from '@/components/graphics/animated/DocStack';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { BrochureCard } from './BrochureCard';
import { useBrochureGate } from './useBrochureGate';
import { deriveCategories } from '@/lib/brochure-categories';
import type { Brochure } from '@/lib/firebase/types';

/**
 * The list this whole feature works with never carries Firestore Timestamp
 * fields — they're stripped in brochures/page.tsx before crossing from the
 * Server Component into this Client Component. Every brochure component
 * (card, gate modal, viewer) shares this same trimmed type.
 */
export type BrochureListItem = Omit<Brochure, 'createdAt' | 'updatedAt'> & {
  /** The linked project's cover photo, used when the brochure has no cover of its own. */
  projectCover?: string;
  /** Project id of the linked project's plot layout, if it has one (for the drawn cover). */
  layoutKey?: string;
  /** One line from the layout when the brochure has no description ("15 plots · 1,865–2,192 sq ft"). */
  summary?: string;
};

const BENEFITS = [
  {
    Icon: Zap,
    title: 'Easy Access',
    text: 'Enter your number and the brochure opens in a new tab.',
  },
  {
    Icon: ShieldCheck,
    title: 'Secure & Private',
    text: 'Your information is kept confidential and never shared.',
  },
  {
    Icon: Activity,
    title: 'Track Activity',
    text: 'We note which brochures you view so our team can help you better.',
  },
  {
    Icon: Download,
    title: 'Download Option',
    text: 'Download brochures for offline reference.',
  },
];

const ALL = 'All';

export function BrochureLibrary({
  brochures,
  loadFailed,
}: {
  brochures: BrochureListItem[];
  loadFailed?: boolean;
}) {
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [search, setSearch] = useState('');
  const gate = useBrochureGate();
  const setGateFor = gate.open;

  // Links like /brochures?open=<id> (from a project page or a WhatsApp share) open that brochure straight away.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('open');
    const b = id && brochures.find((x) => x.id === id);
    if (!b) return;
    document.getElementById(`brochure-${b.id}`)?.scrollIntoView({ block: 'center' });
    const t = window.setTimeout(() => setGateFor(b), 500);
    return () => window.clearTimeout(t);
  }, [brochures, setGateFor]);

  // Categories come from live data, never a hardcoded JSX list.
  const categories = useMemo(
    () => [ALL, ...deriveCategories(brochures)],
    [brochures]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return brochures.filter((b) => {
      const matchesCategory =
        activeCategory === ALL || b.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return [b.title, b.projectName, b.description, b.category]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(q));
    });
  }, [brochures, activeCategory, search]);

  return (
    <>
      <section className="relative isolate overflow-clip bg-navy-950 py-16 md:py-24">
        {/* ambient glass backdrop */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="orb absolute -left-32 top-10 h-[420px] w-[420px] rounded-full bg-gold-500/20 blur-[110px]" />
          <div className="orb slow absolute -right-24 bottom-0 h-[460px] w-[460px] rounded-full bg-[#2f5aa8]/25 blur-[120px]" />
          <GridPattern className="text-ivory-100/[0.035]" id="brochure-grid" />
        </div>

        <Container>
          {/* Glass toolbar: filters + search, full width so both columns line up under it */}
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-2.5 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl md:flex-row md:items-center md:justify-between">
            <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  aria-pressed={activeCategory === cat}
                  className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                    activeCategory === cat
                      ? 'bg-gradient-to-b from-gold-300 to-gold-500 text-navy-950 shadow-[0_8px_20px_-10px_rgba(249,197,31,0.9)]'
                      : 'text-ivory-100/70 hover:bg-white/[0.06] hover:text-ivory-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative md:w-80">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ivory-100/45" />
              <label htmlFor="brochure-search" className="sr-only">
                Search projects
              </label>
              <input
                id="brochure-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search brochures…"
                className="w-full rounded-xl border border-white/10 bg-navy-950/40 py-2.5 pl-11 pr-4 text-sm text-ivory-100 placeholder:text-ivory-100/40 transition-colors focus:border-gold-400/60 focus:bg-navy-950/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_340px]">
            {/* Main column */}
            <div>
              {loadFailed ? (
                <EmptyGlass text="Unable to load brochures. Please try again." />
              ) : brochures.length === 0 ? (
                <EmptyGlass text="New brochures are coming soon." />
              ) : filtered.length === 0 ? (
                <EmptyGlass text="No brochures match your search." />
              ) : filtered.length === 1 ? (
                <div id={`brochure-${filtered[0].id}`}>
                  <BrochureCard brochure={filtered[0]} onView={setGateFor} wide />
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2">
                  {filtered.map((b) => (
                    <div key={b.id} id={`brochure-${b.id}`} className="h-full">
                      <BrochureCard brochure={b} onView={setGateFor} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Glass benefits panel */}
            <aside className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-6 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-7 lg:sticky lg:top-28">
              <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              <DocStack />
              <p className="mt-5 font-display text-xl text-ivory-100">Open any brochure in seconds</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ivory-100/55">One quick step, then the PDF opens in a new tab to read or save.</p>
              <ul className="mt-6 divide-y divide-white/[0.07]">
                {BENEFITS.map(({ Icon, title, text }) => (
                  <li key={title} className="flex gap-3.5 py-4 first:pt-0 last:pb-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-400/25 bg-gold-500/10">
                      <Icon size={17} className="text-gold-300" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-ivory-100">{title}</h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-ivory-100/60">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </Container>
      </section>

      {gate.modal}
    </>
  );
}

function EmptyGlass({ text }: { text: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] p-10 text-center backdrop-blur-xl">
      <DocStack small />
      <p className="mt-5 text-ivory-100/70">{text}</p>
    </div>
  );
}

export function BrochureGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
