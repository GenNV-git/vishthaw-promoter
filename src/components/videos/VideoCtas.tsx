'use client';

import Link from 'next/link';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

/** The site's own "Book a site visit" and project links, with a click event for the video section. */
export function VideoCtas({ visitHref, projectHref, placement }: { visitHref: string; projectHref: string; placement: string }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <Link
        href={visitHref}
        onClick={() => trackEvent('site_visit_click', { placement })}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-7 font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        <CalendarCheck size={17} /> Book a site visit
      </Link>
      <Link href={projectHref} className="group inline-flex min-h-11 items-center justify-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700">
        View project details <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
