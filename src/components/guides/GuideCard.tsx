import Link from 'next/link';
import { ArrowRight, Clock, Compass } from 'lucide-react';
import { VastuHeroArt } from '@/components/guides/VastuHeroArt';
import type { Guide } from '@/lib/guides';

const POINTS = ['Main-door padas', 'Room-by-room plan', '10-point buyer checklist'];

/**
 * A guide as a wide feature card: the animated dusk illustration beside a
 * light panel with the title, three highlights and a logo-blue "Read the guide".
 */
export function GuideCard({ guide, headingLevel = 'h3' }: { guide: Guide; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <Link
      href={guide.href}
      className="group relative grid overflow-hidden rounded-[28px] bg-white shadow-[0_40px_80px_-44px_rgba(16,108,182,0.6)] ring-1 ring-navy-900/[0.08] lg:grid-cols-[1.05fr_1fr]"
    >
      <div className="relative overflow-hidden bg-gradient-to-b from-[#0b2442] via-[#14355a] to-[#3a2a3a]">
        <div aria-hidden className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-[#f08a3c]/25 blur-3xl" />
        <VastuHeroArt className="relative block h-auto w-full transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]" />
      </div>
      <div className="relative flex flex-col justify-center bg-gradient-to-br from-white to-[#eef5fc] p-6 sm:p-10">
        <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/10 blur-3xl" />
        <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-brand-600/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 ring-1 ring-brand-600/20">
          <Compass size={13} /> Buyer guide · {guide.topic}
        </span>
        <H className="relative mt-4 font-display text-[28px] font-semibold leading-[1.1] text-navy-900 sm:text-[36px]">{guide.title}</H>
        <p className="relative mt-3 text-[15px] leading-relaxed text-charcoal-700">{guide.excerpt}</p>
        <ul className="relative mt-5 flex flex-wrap gap-2">
          {POINTS.map((p) => (
            <li key={p} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-brand-700 ring-1 ring-brand-600/20">
              {p}
            </li>
          ))}
        </ul>
        <div className="relative mt-7 flex items-center gap-5">
          <span className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,108,182,0.75)] transition-colors group-hover:bg-brand-700">
            Read the guide <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm text-charcoal-500">
            <Clock size={15} /> {guide.readMins} min read
          </span>
        </div>
      </div>
    </Link>
  );
}
