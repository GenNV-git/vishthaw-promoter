import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { TOOLS } from '@/lib/tools';
import { ToolIcon } from './ToolIcon';
import { cn } from '@/lib/utils/cn';

/** Cards linking to every calculator. `exclude` hides the one you are on. */
export function ToolsGrid({ exclude, compact, dense, cta = !exclude, className }: { exclude?: string; compact?: boolean; /** two small cards per row on phones, without the blurb */ dense?: boolean; cta?: boolean; className?: string }) {
  const list = TOOLS.filter((t) => t.slug !== exclude);
  return (
    <ul className={cn('grid gap-3 sm:grid-cols-2 sm:gap-4', dense && 'grid-cols-2', compact ? 'lg:grid-cols-3' : 'lg:grid-cols-4', className)}>
      {list.map((t, i) => (
        <li key={t.slug} data-reveal="up" style={{ ['--d' as string]: `${(i % 4) * 60}ms` }}>
          <Link
            href={t.href}
            className={cn('group relative flex h-full flex-col overflow-hidden rounded-2xl border border-navy-900/10 bg-white transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-gold-500/60 hover:shadow-[0_24px_44px_-28px_rgba(13,40,68,0.55)] sm:p-6', dense ? 'p-4' : 'p-5')}
          >
            <span aria-hidden className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold-500/[0.08] transition-transform duration-500 group-hover:scale-150" />
            <span className={cn('relative grid place-items-center rounded-xl bg-navy-900 text-gold-400 transition-colors duration-500 group-hover:bg-gold-500 group-hover:text-navy-950', dense ? 'h-10 w-10 sm:h-12 sm:w-12' : 'h-12 w-12')}>
              <ToolIcon icon={t.icon} />
            </span>
            <span className={cn('relative flex items-start justify-between gap-2 sm:mt-5 sm:gap-3', dense ? 'mt-3' : 'mt-5')}>
              <span className={cn('font-display font-semibold leading-snug text-navy-900 sm:text-lg', dense ? 'text-[15.5px]' : 'text-lg')}>{t.title}</span>
              <ArrowUpRight size={18} className={cn('mt-1 shrink-0 text-charcoal-500 transition-all duration-300 group-hover:rotate-45 group-hover:text-navy-900', dense && 'hidden sm:block')} />
            </span>
            {!compact && <span className={cn('relative mt-2 text-sm leading-relaxed text-charcoal-700', dense && 'hidden sm:block')}>{t.blurb}</span>}
          </Link>
        </li>
      ))}
      {cta && (
        <li data-reveal="up" style={{ ['--d' as string]: '180ms' }} className={cn(dense && 'col-span-2 sm:col-span-1')}>
          <Link
            href="/enquire"
            className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-navy-950 p-5 text-white transition-transform duration-500 ease-premium hover:-translate-y-1 sm:p-6"
          >
            <span aria-hidden className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-500/20 blur-2xl" />
            <span className="relative font-serif text-2xl font-medium italic leading-snug">Need a full cost sheet for a plot?</span>
            <span className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-400">
              Talk to our team <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:rotate-45" />
            </span>
          </Link>
        </li>
      )}
    </ul>
  );
}
