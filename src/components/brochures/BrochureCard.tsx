'use client';

import { ArrowUpRight, FileText } from 'lucide-react';
import { BrochureMedia } from './BrochureMedia';
import { cn } from '@/lib/utils/cn';
import type { BrochureListItem } from './BrochureLibrary';

/**
 * Glass brochure card. All content comes from Admin -> Brochures.
 * `wide` lays the card out horizontally - used when only one brochure is
 * showing, so the page never looks half-empty.
 */
export function BrochureCard({
  brochure,
  onView,
  wide = false,
}: {
  brochure: BrochureListItem;
  onView: (brochure: BrochureListItem) => void;
  wide?: boolean;
}) {
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] shadow-[0_30px_60px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-[transform,border-color,background-color] duration-500 ease-premium hover:-translate-y-1.5 hover:border-gold-400/40 hover:bg-white/[0.07]',
        wide && 'md:min-h-[420px] md:flex-row'
      )}
    >
      {/* glass highlight + hover shine */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 z-10 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.12] to-transparent opacity-0 transition-[transform,opacity] duration-1000 ease-premium group-hover:translate-x-[420%] group-hover:opacity-100"
      />

      <div className={cn('relative overflow-hidden bg-navy-900', wide ? 'aspect-[16/10] md:aspect-auto md:w-[54%]' : 'aspect-[16/10]')}>
        <BrochureMedia b={brochure} sizes={wide ? '(max-width: 768px) 100vw, 480px' : '(max-width: 640px) 100vw, 400px'} />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/45 via-transparent to-transparent" />
        {brochure.fileSize && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-navy-950/40 px-3 py-1.5 text-xs font-medium text-ivory-100 backdrop-blur-md">
            <FileText size={13} className="text-gold-300" /> PDF · {brochure.fileSize}
          </span>
        )}
        {brochure.category && (
          <span className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-ivory-100 backdrop-blur-md">
            {brochure.category}
          </span>
        )}
      </div>

      <div className={cn('flex flex-1 flex-col p-6', wide && 'md:justify-center md:p-9')}>
        {brochure.projectName && (
          <p className="text-xs font-medium tracking-[0.14em] text-gold-300/90">{brochure.projectName.toUpperCase()}</p>
        )}
        <h3 className={cn('mt-2 font-display leading-snug text-ivory-100', wide ? 'text-2xl md:text-[28px]' : 'text-xl')}>
          {brochure.title}
        </h3>
        {(brochure.description || brochure.summary) && (
          <p className={cn('mt-3 text-sm leading-relaxed text-ivory-100/65', !wide && 'line-clamp-2')}>{brochure.description || brochure.summary}</p>
        )}
        {!wide && <span aria-hidden className="block h-6 shrink-0" />}

        <button
          type="button"
          onClick={() => onView(brochure)}
          className={cn(
            'group/btn inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-600 px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-[0_14px_30px_-14px_rgba(249,197,31,0.8)] transition-transform duration-300 ease-premium hover:-translate-y-0.5',
            wide ? 'mt-7 md:self-start' : 'mt-auto w-full'
          )}
        >
          View brochure
          <ArrowUpRight size={16} className="transition-transform duration-300 group-hover/btn:rotate-45" />
        </button>
      </div>
    </article>
  );
}
