'use client';

import Image from '@/components/ui/Img';
import { ArrowUpRight, Check, FileText, Lock } from 'lucide-react';
import { useBrochureGate } from './useBrochureGate';
import type { BrochureListItem } from './BrochureLibrary';
import { cn } from '@/lib/utils/cn';
import { StarScatter } from '@/components/brand/StarScatter';

const INSIDE = ['Master layout with every plot size', 'Location advantages and drive times', 'Route map from GST Road', 'Amenities and contact details'];

/**
 * A brochure as a feature card: the cover shown whole on a blue panel,
 * what is inside, and the button that asks for a mobile number and then
 * opens the PDF (same lead capture as before).
 */
export function BrochureFeature({ brochure, compact, className }: { brochure: BrochureListItem; compact?: boolean; className?: string }) {
  const gate = useBrochureGate();
  const cover = brochure.coverImage;
  return (
    <>
      <article className={cn('grid overflow-hidden rounded-[28px] border border-navy-900/10 bg-white shadow-soft sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]', className)}>
        <div className="relative isolate flex items-center justify-center overflow-hidden bg-gradient-to-br from-navy-900 to-navy-950 px-8 py-8 sm:py-10">
          <StarScatter tone="light" seed={17} spacing={90} className="absolute inset-0 -z-10" />
          <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-1/2 w-3/4 -translate-x-1/2 rounded-full bg-gold-500/30 blur-3xl" />
          {cover ? (
            <button type="button" onClick={() => gate.open(brochure)} className="group relative w-full max-w-[160px] transition-transform sm:max-w-[220px] duration-500 ease-premium [transform:rotate(-4deg)] hover:[transform:rotate(0deg)_translateY(-6px)]" aria-label={`Open ${brochure.title}`}>
              <Image src={cover} alt={`Cover of ${brochure.title}`} width={900} height={1273} sizes="220px" className="h-auto w-full rounded-md shadow-[0_30px_50px_-18px_rgba(0,0,0,0.8)] ring-1 ring-white/40" />
            </button>
          ) : (
            <FileText size={80} className="text-white/80" />
          )}
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">Project brochure</p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-navy-900 sm:text-[28px]">{brochure.title}</h3>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-charcoal-700">
            {brochure.fileSize && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-sand-100 px-2 py-0.5 text-xs font-semibold text-navy-900">
                <FileText size={13} /> PDF · {brochure.fileSize}
              </span>
            )}
            {(brochure.description || brochure.summary) && <span>{brochure.description || brochure.summary}</span>}
          </p>
          {!compact && (
            <ul className="mt-5 grid gap-2 text-sm text-navy-900 sm:grid-cols-2">
              {INSIDE.map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-500 text-navy-950">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => gate.open(brochure)}
            className="mt-7 inline-flex items-center justify-center gap-2 self-start rounded-lg bg-brand-600 px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700"
          >
            View brochure <ArrowUpRight size={17} />
          </button>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-charcoal-500">
            <Lock size={12} /> Enter your mobile number and the PDF opens in a new tab.
          </p>
        </div>
      </article>
      {gate.modal}
    </>
  );
}
