import Image from 'next/image';
import { ArrowRight, FileText, MapPin, Route, Ruler, ShieldCheck, Trees } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { MEDIA } from '@/lib/media';

/**
 * FEATURED-PROJECT - the layout open for booking, on a deep-blue panel with
 * the chevron texture: the artist's impression shown whole, a strip of real
 * site photos at their own shapes, key specs and the two main actions.
 */
export function FeaturedProject({
  id,
  name,
  location,
  intro,
  plotRange,
}: {
  id: string;
  name: string;
  location?: string;
  intro?: string;
  plotRange: string;
}) {
  const render = MEDIA.render;
  const strip = [MEDIA.entrance, MEDIA.site[3], MEDIA.site[1], MEDIA.site[0], MEDIA.site[2]];
  const specs = [
    { Icon: Ruler, k: 'Plot sizes', v: plotRange },
    { Icon: Route, k: 'Roads', v: '23 – 40 ft black-top' },
    { Icon: ShieldCheck, k: 'Approval', v: 'DTCP approved' },
    { Icon: Trees, k: 'Inside', v: 'Park, lights, CCTV' },
  ];

  return (
    <section id="featured-project" className="relative isolate overflow-hidden bg-gradient-to-br from-navy-900 via-navy-950 to-navy-950 py-20 text-white md:py-28">
      <div aria-hidden className="bg-chevrons-light absolute inset-0 -z-10" />
      <div aria-hidden className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-gold-500/20 blur-3xl" />
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          {/* visuals */}
          <div className="min-w-0">
            <figure data-reveal="scale" className="relative overflow-hidden rounded-[24px] bg-white/5 p-2 ring-1 ring-white/15">
              <Image src={render.src} alt={render.alt} width={render.w} height={render.h} sizes="(min-width: 1024px) 640px, 100vw" className="h-auto w-full rounded-[18px]" />
              <span className="absolute right-4 top-4 rounded-full bg-navy-950/60 px-3 py-1 text-[11px] font-medium backdrop-blur">Artist&apos;s impression</span>
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-gold-500 px-3.5 py-1.5 text-xs font-semibold text-navy-950">
                <span className="h-1.5 w-1.5 rounded-full bg-navy-950" /> Open for booking
              </span>
            </figure>
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
              {strip.map((m) => (
                <figure key={m.src} className="h-24 shrink-0 overflow-hidden rounded-xl ring-1 ring-white/20 sm:h-28">
                  <Image src={m.src} alt={m.alt} width={m.w} height={m.h} sizes={`${Math.round((112 * m.w) / m.h)}px`} className="h-full w-auto" />
                </figure>
              ))}
            </div>
          </div>

          {/* details */}
          <div>
            <Eyebrow onDark>Ongoing project</Eyebrow>
            <h2 data-reveal="up" className="h-section mt-4 text-white">{name}</h2>
            {location && (
              <p data-reveal="up" className="mt-3 flex items-start gap-2 text-white/80">
                <MapPin size={18} className="mt-0.5 shrink-0 text-gold-400" /> {location}
              </p>
            )}
            {intro && (
              <p data-reveal="up" style={{ ['--d' as string]: '80ms' }} className="mt-5 leading-relaxed text-white/75">
                {intro}
              </p>
            )}
            <dl className="mt-8 grid grid-cols-2 gap-3">
              {specs.map(({ Icon, k, v }, i) => (
                <div key={k} data-reveal="up" style={{ ['--d' as string]: `${120 + i * 70}ms` }} className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur">
                  <Icon size={20} className="text-gold-400" />
                  <dt className="mt-2 text-xs text-white/60">{k}</dt>
                  <dd className="text-sm font-semibold sm:text-[15px]">{v}</dd>
                </div>
              ))}
            </dl>
            <div data-reveal="up" style={{ ['--d' as string]: '400ms' }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href={`/projects/${id}`} variant="gold">
                View project <ArrowRight size={17} />
              </Button>
              <Button href="/brochures" variant="outlineLight">
                <FileText size={17} /> Get the brochure
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
