import { ArrowRight, FileText, MapPin, Phone, Route, Ruler, ShieldCheck, Trees } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { AutoSwiper, type SwipeSlide } from '@/components/ui/AutoSwiper';
import { GreenParadiseLogo } from '@/components/brand/GreenParadiseLogo';
import { LeafSprig } from '@/components/brand/Leaf';

/** Real Green Paradise photos, each saved as an exact 4:3 frame (960 x 720). */
const PHOTOS: SwipeSlide[] = [
  { src: '/img/green-paradise/slides/entrance.webp', w: 960, h: 720, alt: 'The Vishthaw Green Paradise entrance arch at Sri Ramakrishna Nagar, Chengalpattu', caption: 'Entrance arch, Sri Ramakrishna Nagar' },
  { src: '/img/green-paradise/slides/road-car.webp', w: 960, h: 720, alt: 'A car on the black-top road inside Green Paradise', caption: 'Black-top roads inside the layout' },
  { src: '/img/green-paradise/slides/plots.webp', w: 960, h: 720, alt: 'Roads and marked plot boundaries at Green Paradise', caption: 'Plots marked out and ready' },
  { src: '/img/green-paradise/slides/road-flags.webp', w: 960, h: 720, alt: 'Freshly laid black-top road lined with plot flags at Green Paradise', caption: 'Freshly laid roads' },
  { src: '/img/green-paradise/slides/plot-marker.webp', w: 960, h: 720, alt: 'Numbered plot marker stone beside the road at Green Paradise', caption: 'Every plot numbered on site' },
];

/**
 * FEATURED-PROJECT - the layout open for booking, in the light Vishthaw
 * style (white with soft logo-blue tints, blue buttons): the Green Paradise
 * logo in its own colours, real site photos swiping by on their
 * own (one second each, hover to hold), and the key facts in a ruled
 * two-column list beside the two main actions.
 */
export function FeaturedProject({
  id,
  name,
  location,
  intro,
  plotRange,
  phone,
  headingFirst = false,
}: {
  id: string;
  name: string;
  location?: string;
  intro?: string;
  plotRange: string;
  /** Main call number from site settings. */
  phone?: string;
  /** Phones: show 'Ongoing project · Open for booking · name' above the logo and photos. */
  headingFirst?: boolean;
}) {
  const specs = [
    { Icon: Ruler, k: 'Plot sizes', v: plotRange },
    { Icon: Route, k: 'Roads', v: '23, 30 & 40 ft black\u2011top' },
    { Icon: ShieldCheck, k: 'Approval', v: 'DTCP approved layout' },
    { Icon: Trees, k: 'Inside the layout', v: 'Park, street lights, CCTV' },
  ];
  const head = (
    <>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <Eyebrow leaf>Ongoing project</Eyebrow>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-600/[0.14] px-3 py-1 text-xs font-semibold text-brand-600 ring-1 ring-brand-600/30">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500/60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-600" />
            </span>
            Open for booking
          </span>
        </div>
        <h2 data-reveal="up" className="h-section mt-4 text-navy-900">
          {name}
        </h2>
        {location && (
          <p data-reveal="up" className="mt-4 flex items-start gap-2 font-medium text-charcoal-700">
            <MapPin size={18} className="mt-0.5 shrink-0 text-brand-600" /> {location}
          </p>
        )}
    </>
  );

  const tel = phone ? `tel:${phone.replace(/\s/g, '')}` : undefined;

  return (
    <section id="featured-project" className="relative isolate overflow-hidden bg-gradient-to-b from-white via-[#eff5fa] to-white py-14 md:py-24">
      {/* light backdrop: soft logo-blue and gold glows */}
      <div aria-hidden className="absolute -right-40 -top-48 -z-10 h-[30rem] w-[30rem] rounded-full bg-brand-500/[0.12] blur-3xl" />
      <div aria-hidden className="absolute -bottom-56 -left-48 -z-10 h-[32rem] w-[32rem] rounded-full bg-gold-500/[0.10] blur-3xl" />
      <div aria-hidden className="absolute left-[8%] top-[18%] -z-10 h-72 w-72 rounded-full bg-emerald-500/[0.09] blur-3xl" />
      <LeafSprig id="fp-leaf" className="absolute -left-3 bottom-6 -z-10 w-20 opacity-30 sm:w-28 lg:bottom-10 lg:w-32" />
      <LeafSprig id="fp-leaf2" flip className="absolute -right-3 top-6 -z-10 hidden w-24 opacity-20 lg:block" />

      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_1fr] lg:gap-20">
          {headingFirst && <div className="-mb-6 min-w-0 lg:hidden">{head}</div>}
          {/* ------------------------------ visuals ------------------------------ */}
          <div className="relative min-w-0">
            <div aria-hidden className="bg-dots-gold absolute -left-5 top-10 hidden h-24 w-24 rounded-lg opacity-70 sm:block" />
            {/* the logo, transparent, above the photos */}
            <div data-reveal="up" className="relative mx-auto mb-7 w-[84%] max-w-[400px] sm:mb-9">
              <GreenParadiseLogo id="gpl-featured" animated title={name} />
            </div>
            <div data-reveal="up" style={{ ['--d' as string]: '120ms' }}>
              <AutoSwiper
                variant="card"
                slides={PHOTOS}
                stayMs={1000}
                swipeMs={600}
                aspect={4 / 3}
                sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
                surface="light"
                bars={false}
                label={`${name} site photos`}
              />
            </div>
          </div>

          {/* ------------------------------ details ------------------------------ */}
          <div className="min-w-0">
            <div className={headingFirst ? 'hidden lg:block' : undefined}>{head}</div>
            {intro && (
              <p data-reveal="up" style={{ ['--d' as string]: '80ms' }} className="mt-6 text-[15px] leading-relaxed text-charcoal-700 sm:text-base">
                {intro}
              </p>
            )}

            <dl className="mt-9 grid grid-cols-2 rounded-2xl border border-navy-900/[0.08] bg-white/80 px-4 shadow-[0_24px_50px_-36px_rgba(16,108,182,0.5)] backdrop-blur sm:px-5">
              {specs.map(({ Icon, k, v }, i) => (
                <div
                  key={k}
                  data-reveal="up"
                  style={{ ['--d' as string]: `${120 + i * 70}ms` }}
                  className={`flex flex-col items-start gap-2.5 border-navy-900/[0.08] py-5 sm:flex-row sm:gap-3 ${i < 2 ? 'border-b' : ''} ${i % 2 === 0 ? 'border-r pr-3 sm:pr-5' : 'pl-4 sm:pl-6'}`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-[0_8px_18px_-8px_rgba(16,108,182,0.8)] sm:h-10 sm:w-10">
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-charcoal-500 sm:text-[11px]">{k}</dt>
                    <dd className="mt-1 text-sm font-semibold leading-snug text-navy-900 sm:text-[15px]">{v}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <div data-reveal="up" style={{ ['--d' as string]: '400ms' }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href={`/projects/${id}`}>
                View project <ArrowRight size={17} />
              </Button>
              <Button href="/brochures" variant="outlineDark">
                <FileText size={17} /> Get the brochure
              </Button>
            </div>

            {phone && tel && (
              <p data-reveal="up" style={{ ['--d' as string]: '460ms' }} className="mt-6 flex items-center gap-2 text-sm text-charcoal-500">
                <Phone size={15} className="text-brand-600" />
                Questions? Call
                <a href={tel} className="font-semibold text-brand-600 underline-offset-4 hover:text-brand-600 hover:underline">
                  {phone}
                </a>
              </p>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
