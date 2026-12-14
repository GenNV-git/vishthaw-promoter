import Link from 'next/link';
import { ChevronRight, MapPin } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { AutoSwiper, type SwipeSlide } from '@/components/ui/AutoSwiper';
import { GreenParadiseLogo } from '@/components/brand/GreenParadiseLogo';

/**
 * PROJECT SHOWCASE HEADER - the top of a flagship project's own page:
 * the project banners (3 s each, hover to hold), then a light Vishthaw-blue
 * band with the animated logo in its own colours, the name, location,
 * status chips and the main actions.
 */
export function ProjectShowcaseHeader({
  name,
  location,
  banners,
  mobile,
  chips,
  children,
}: {
  name: string;
  location?: string;
  banners: SwipeSlide[];
  /** The 4:3 phone versions of the banners. */
  mobile: SwipeSlide[];
  chips: string[];
  children?: React.ReactNode;
}) {
  return (
    <>
      <section aria-label={`${name} highlights`} className="bg-white pt-[72px] lg:pt-[78px]">
        <div className="sm:hidden">
          <AutoSwiper slides={mobile} stayMs={3000} swipeMs={600} sizes="100vw" priority label={`${name} banners`} variant="banner" barsBelow />
        </div>
        <div className="mx-auto hidden max-w-[1760px] sm:block lg:px-4 lg:pb-6 lg:pt-4 xl:px-6">
          <AutoSwiper
            slides={banners}
            stayMs={3000}
            swipeMs={700}
            sizes="(min-width: 1760px) 1712px, (min-width: 1024px) calc(100vw - 40px), 100vw"
            frameClassName="lg:rounded-[22px] lg:shadow-[0_30px_70px_-40px_rgba(13,40,68,0.55)]"
            label={`${name} banners`}
            variant="banner"
          />
        </div>
      </section>

      <section className="relative isolate overflow-hidden bg-gradient-to-b from-white via-[#f3f7fb] to-[#ebf2f9] pb-20 pt-6 md:pb-24 md:pt-10">
        <div aria-hidden className="bg-chevrons absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(ellipse_70%_80%_at_80%_0%,#000_10%,transparent_70%)]" />
        <div aria-hidden className="absolute -left-40 -top-40 -z-10 h-[28rem] w-[28rem] rounded-full bg-emerald-500/[0.08] blur-3xl" />
        <div aria-hidden className="absolute -right-32 top-10 -z-10 h-[26rem] w-[26rem] rounded-full bg-brand-500/[0.12] blur-3xl" />
        <Container>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-charcoal-500">
            <Link href="/" className="transition-colors hover:text-brand-600">Home</Link>
            <ChevronRight size={14} aria-hidden />
            <Link href="/projects" className="transition-colors hover:text-brand-600">Projects</Link>
            <ChevronRight size={14} aria-hidden />
            <span className="font-medium text-brand-600">{name}</span>
          </nav>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,470px)_1fr] lg:gap-16">
            <div className="mx-auto w-full max-w-[420px] lg:mx-0 lg:max-w-none">
              <GreenParadiseLogo id="gpl-page" animated title={name} />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-[clamp(34px,4.6vw,56px)] font-semibold leading-[1.05] tracking-[-0.01em] text-navy-900">{name}</h1>
              {location && (
                <p className="mt-4 flex items-start gap-2 font-medium text-charcoal-700">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" /> {location}
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-2">
                {chips.map((c, i) => (
                  <span
                    key={c}
                    className={
                      i === 0
                        ? 'inline-flex items-center gap-2 rounded-full bg-brand-600 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-[0_8px_18px_-8px_rgba(16,108,182,0.8)]'
                        : 'rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-600 ring-1 ring-brand-600/30'
                    }
                  >
                    {i === 0 && <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />}
                    {c}
                  </span>
                ))}
              </div>
              {children}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
