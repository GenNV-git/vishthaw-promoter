import Image from '@/components/ui/Img';
import Link from 'next/link';
import { ArrowRight, Box, Check, MapPin, MousePointerClick, Navigation } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { GridPattern } from '@/components/graphics/GridPattern';
import type { ProjectLocation } from '@/lib/layouts/locations';

const d = (ms: number) => ({ ['--d' as string]: `${ms}ms` }) as React.CSSProperties;

/**
 * PROJECT-SPOTLIGHT - on the Projects page, under the project cards:
 * an introduction to the 3D plot picker and the location board of the
 * layout that has them. Numbers come from the layout
 * and location data, so they stay in step with those pages.
 */
export function ProjectSpotlight({
  projectId,
  name,
  plots,
  siteAreaSqm,
  location,
}: {
  projectId: string;
  name: string;
  plots: number;
  siteAreaSqm: number;
  location: ProjectLocation | null;
}) {
  const nearest = location
    ? location.groups
        .flatMap((g) => g.places)
        .filter((p) => location.highlights.includes(p.name))
        .sort((a, b) => location.highlights.indexOf(a.name) - location.highlights.indexOf(b.name))
    : [];

  return (
    <section id="PROJECT-SPOTLIGHT" className="relative overflow-hidden bg-ivory-200 py-20 md:py-28">
      <GridPattern className="text-brand-600/[0.06]" id="spot-grid" />
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <p data-reveal="up" className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white/60 px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.2em] text-brand-600">
            Spotlight · {name}
          </p>
          <h2 data-reveal="up" style={d(80)} className="h-section mt-5 text-navy-900">
            Walk the layout <em className="font-normal text-brand-600">before you visit</em>
          </h2>
          <p data-reveal="up" style={d(140)} className="t-lead mx-auto mt-5 max-w-2xl text-charcoal-700">
            {name} is the first Vishthaw layout you can explore plot by plot online, built from its approved plan, with a location
            board that shows how far everything really is.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:mt-16 lg:grid-cols-2 lg:gap-8">
          {/* ------------------------------ 3D picker ------------------------------ */}
          <article data-reveal="up" className="group relative flex flex-col overflow-hidden rounded-[28px] bg-navy-950 text-ivory-100 shadow-[0_40px_80px_-50px_rgba(13,40,68,0.9)]">
            <Link href={`/projects/${projectId}/plots`} className="relative block aspect-[16/9.4] overflow-hidden">
              <Image
                src="/img/green-paradise-master-layout.webp"
                alt={`The ${name} 3D plot picker: all ${plots} plots along the main road, with the entrance arch`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-[1.04]"
              />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-950 to-transparent" />
              <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-gold-500 px-3.5 py-1.5 text-xs font-semibold text-navy-950">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-navy-950/60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-navy-950" />
                </span>
                Interactive 3D
              </span>
            </Link>
            <div className="flex flex-1 flex-col p-7 sm:p-9">
              <p className="flex items-center gap-2 text-sm text-gold-300">
                <Box size={16} /> 3D plot picker
              </p>
              <h3 className="mt-2 font-display text-[28px] leading-tight sm:text-[32px]">Pick your plot in 3D</h3>
              <ul className="mt-5 space-y-3 text-[15px] text-ivory-100/75">
                {[
                  `All ${plots} plots of the approved plan on the ${siteAreaSqm.toLocaleString('en-IN')} m² site, drawn to scale`,
                  'Turn, zoom, or switch to the top view; the entrance arch, CCTV and street lights are all there',
                  'Tap a plot for its size, area in sq ft and cents, and which way it faces',
                  'See what is available, reserved or booked, then pick up to four plots and request a booking',
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold-500/15">
                      <Check size={12} className="text-gold-300" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <Link
                  href={`/projects/${projectId}/plots`}
                  className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-400"
                >
                  <MousePointerClick size={16} /> Open the 3D plot picker <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </article>

          {/* ---------------------------- location board ---------------------------- */}
          {location && (
            <article
              data-reveal="up"
              style={d(120)}
              className="group relative flex flex-col overflow-hidden rounded-[28px] border border-gold-500/30 bg-[#f8fafd] shadow-[0_40px_80px_-50px_rgba(13,40,68,0.5)]"
            >
              <Link href={`/projects/${projectId}#LOCATION-ADVANTAGES`} className="relative block aspect-[16/9.4] overflow-hidden">
                <Image
                  src={location.mapImage}
                  alt={`${name} location map: the layout with all plots and sizes`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[50%_20%] transition-transform duration-[1.4s] ease-premium group-hover:scale-[1.04]"
                />
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-[#f8fafd] to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-ivory-100">
                  <MapPin size={13} className="text-gold-300" /> Location board
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-7 sm:p-9">
                <p className="flex items-center gap-2 text-sm text-brand-600">
                  <Navigation size={15} /> Location &amp; distances
                </p>
                <h3 className="mt-2 font-display text-[28px] leading-tight text-navy-900 sm:text-[32px]">Everything nearby, measured</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-charcoal-700">{location.place}.</p>
                {nearest.length > 0 && (
                  <ul className="mt-5 grid grid-cols-3 gap-2.5">
                    {nearest.map((p) => (
                      <li key={p.name} className="rounded-2xl border border-gold-500/25 bg-white/80 px-3 py-3 text-center">
                        <span className="block font-display text-2xl leading-none text-navy-900">
                          {p.approx ? '≈' : ''}
                          {p.min}
                          <span className="ml-0.5 text-xs text-charcoal-500">min</span>
                        </span>
                        <span className="mt-1.5 block text-[11.5px] leading-snug text-charcoal-700">{p.name}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-5 text-[15px] leading-relaxed text-charcoal-700">
                  Plus schools, colleges, hospitals, banks and the temple, each with its road distance from the site.
                </p>
                <div className="mt-auto pt-8">
                  <Link
                    href={`/projects/${projectId}#LOCATION-ADVANTAGES`}
                    className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-sm font-semibold text-ivory-100 transition-colors hover:bg-navy-800"
                  >
                    See the location board <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          )}
        </div>
      </Container>
    </section>
  );
}
