import Link from 'next/link';
import { ArrowRight, Clock, Compass } from 'lucide-react';
import { VastuHeroArt } from '@/components/guides/VastuHeroArt';
import { guideDate, type Guide } from '@/lib/guides';

const POINTS = ['Main-door padas', 'Room-by-room plan', '10-point buyer checklist'];

/**
 * A guide as a feature card: the animated dusk illustration beside a light
 * panel with the title, three highlights and a logo-blue "Read the guide".
 * On phones it shrinks to a compact blog card: picture, title, date, link.
 */
export function GuideCard({ guide, headingLevel = 'h3' }: { guide: Guide; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <Link
      href={guide.href}
      className="group relative mx-auto grid max-w-[360px] overflow-hidden rounded-[20px] bg-white shadow-[0_30px_60px_-40px_rgba(16,108,182,0.6)] ring-1 ring-navy-900/[0.08] sm:max-w-none sm:rounded-[28px] lg:grid-cols-[1.05fr_1fr]"
    >
      <div className="relative overflow-hidden bg-gradient-to-b from-[#0b2442] via-[#14355a] to-[#3a2a3a]">
        <div aria-hidden className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-[#f08a3c]/25 blur-3xl" />
        <VastuHeroArt className="relative block h-auto w-full transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]" />
      </div>
      <div className="relative flex flex-col justify-center bg-gradient-to-br from-white to-[#ebf2f9] p-5 sm:p-10">
        <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/10 blur-3xl" />
        <span className="relative hidden w-fit items-center gap-2 rounded-full sm:inline-flex bg-brand-600/[0.14] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-600 ring-1 ring-brand-600/30">
          <Compass size={13} /> Buyer guide · {guide.topic}
        </span>
        <H className="relative line-clamp-2 font-display text-[21px] font-semibold leading-[1.15] text-navy-900 sm:mt-4 sm:line-clamp-none sm:text-[32px]">{guide.title}</H>
        <p className="relative mt-2 text-xs text-charcoal-500 sm:hidden">
          {guideDate(guide.updated)} <span className="mx-1.5 text-navy-900/20">|</span> {guide.readMins} min read
        </p>
        <span className="relative mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 sm:hidden">
          Read the guide <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
        </span>
        <p className="relative mt-3 hidden text-[15px] leading-relaxed text-charcoal-700 sm:block">{guide.excerpt}</p>
        <ul className="relative mt-5 hidden flex-wrap gap-2 sm:flex">
          {POINTS.map((p) => (
            <li key={p} className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-brand-600 ring-1 ring-brand-600/30">
              {p}
            </li>
          ))}
        </ul>
        <div className="relative mt-7 hidden items-center gap-5 sm:flex">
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
