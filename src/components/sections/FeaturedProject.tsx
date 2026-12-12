import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Box, FileText, MapPin, Phone, Route, Ruler, ShieldCheck, Trees } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { MEDIA, mediaFor } from '@/lib/media';
import { layoutForProject } from '@/lib/layouts';

/**
 * FEATURED-PROJECT - the layout open for booking, as a corporate showcase on
 * deep navy: the real entrance-arch photo leads, a floating card opens the 3D
 * layout, three site photos sit underneath, and the key facts are set out in a
 * ruled two-column list beside the two main actions.
 */
export function FeaturedProject({
  id,
  name,
  location,
  intro,
  plotRange,
  phone,
}: {
  id: string;
  name: string;
  location?: string;
  intro?: string;
  plotRange: string;
  /** Main call number from site settings. */
  phone?: string;
}) {
  const photo = MEDIA.entrance;
  const layout = layoutForProject({ id, name });
  const shot = layout ? mediaFor(layout.shot) ?? MEDIA.layout3d : undefined;
  const thumbs = [
    { m: MEDIA.site[3], label: 'Black-top roads' },
    { m: MEDIA.site[2], label: 'Plots marked out' },
    { m: MEDIA.site[5], label: 'Ready to build' },
  ];
  const specs = [
    { Icon: Ruler, k: 'Plot sizes', v: plotRange },
    { Icon: Route, k: 'Roads', v: '23, 30 & 40 ft black\u2011top' },
    { Icon: ShieldCheck, k: 'Approval', v: 'DTCP approved layout' },
    { Icon: Trees, k: 'Inside the layout', v: 'Park, street lights, CCTV' },
  ];
  const tel = phone ? `tel:${phone.replace(/\s/g, '')}` : undefined;

  return (
    <section id="featured-project" className="relative isolate overflow-hidden bg-navy-950 py-20 text-white md:py-28">
      {/* quiet backdrop: masked chevrons, a warm gold glow and a cool blue one */}
      <div aria-hidden className="bg-chevrons-light absolute inset-0 -z-10 opacity-50 [mask-image:radial-gradient(ellipse_80%_70%_at_85%_10%,#000_10%,transparent_70%)]" />
      <div aria-hidden className="absolute -right-40 -top-48 -z-10 h-[30rem] w-[30rem] rounded-full bg-gold-500/[0.14] blur-3xl" />
      <div aria-hidden className="absolute -bottom-56 -left-48 -z-10 h-[32rem] w-[32rem] rounded-full bg-brand-500/20 blur-3xl" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold-400/40 to-transparent" />

      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[1.08fr_1fr] lg:gap-20">
          {/* ------------------------------ visuals ------------------------------ */}
          <div className="min-w-0">
            <div className={shot ? 'relative pb-16 sm:pb-20' : 'relative'}>
              <div aria-hidden className="bg-dots-gold absolute -left-5 -top-5 hidden h-24 w-24 rounded-lg opacity-70 sm:block" />
              <figure
                data-reveal="scale"
                className="group relative overflow-hidden rounded-[26px] bg-navy-900 shadow-[0_40px_80px_-32px_rgba(0,0,0,0.85)] ring-1 ring-white/15"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.w}
                  height={photo.h}
                  sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 100vw"
                  className="h-auto w-full transition-transform duration-[1400ms] ease-out group-hover:scale-[1.03]"
                />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/5 to-transparent" />
                <figcaption className={`absolute bottom-4 left-4 sm:bottom-6 sm:left-6 ${shot ? 'max-w-[50%]' : ''}`}>
                  <span className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-semibold text-navy-950 shadow-lg sm:px-3.5 sm:py-1.5 sm:text-xs">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-navy-950/50 motion-reduce:hidden" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-navy-950" />
                    </span>
                    Open for booking
                  </span>
                  <span className="mt-3 block text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300 sm:text-[11px]">Site entrance</span>
                  <span className="mt-1 block text-[12.5px] leading-snug text-white/90 sm:text-sm">
                    Sri Ramakrishna Nagar<span className="hidden sm:inline">, Thimmavaram</span>
                  </span>
                </figcaption>
              </figure>

              {shot && (
                <Link
                  href={`/projects/${id}/plots`}
                  data-reveal="up"
                  style={{ ['--d' as string]: '220ms' }}
                  className="group/card absolute bottom-0 right-3 w-[44%] max-w-[250px] rounded-2xl bg-navy-900/95 p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-gold-400/40 backdrop-blur transition-transform duration-300 hover:-translate-y-1 sm:right-6 lg:-right-8"
                >
                  <span className="relative block overflow-hidden rounded-xl">
                    <Image
                      src={shot.src}
                      alt="Green Paradise master layout in 3D, with every plot numbered"
                      width={shot.w}
                      height={shot.h}
                      sizes="250px"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover/card:scale-105"
                    />
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-navy-950/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-300 backdrop-blur">
                      <Box size={11} /> 3D
                    </span>
                  </span>
                  <span className="flex items-center justify-between gap-2 px-2 pb-1 pt-2 text-[12px] font-semibold sm:text-[13px]">
                    <span className="sm:hidden">View layout</span>
                    <span className="hidden sm:inline">Explore the layout</span>
                    <ArrowUpRight size={15} className="shrink-0 text-gold-400 transition-transform group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5" />
                  </span>
                </Link>
              )}
            </div>

            <ul className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
              {thumbs.map(({ m, label }, i) => (
                <li key={m.src} data-reveal="up" style={{ ['--d' as string]: `${120 + i * 80}ms` }}>
                  <Link href={`/projects/${id}`} className="group/t relative block overflow-hidden rounded-xl ring-1 ring-white/15">
                    <Image
                      src={m.src}
                      alt={m.alt}
                      width={m.w}
                      height={m.h}
                      sizes="(min-width: 1024px) 200px, 33vw"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover/t:scale-105"
                    />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
                    <span className="absolute bottom-1.5 left-2 right-2 truncate text-[10px] font-medium text-white sm:bottom-2 sm:left-2.5 sm:text-xs">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ------------------------------ details ------------------------------ */}
          <div className="min-w-0">
            <Eyebrow onDark>Ongoing project</Eyebrow>
            <h2 data-reveal="up" className="h-section mt-4 text-white">
              {name}
            </h2>
            {location && (
              <p data-reveal="up" className="mt-4 flex items-start gap-2 text-white/80">
                <MapPin size={18} className="mt-0.5 shrink-0 text-gold-400" /> {location}
              </p>
            )}
            {intro && (
              <p data-reveal="up" style={{ ['--d' as string]: '80ms' }} className="mt-6 text-[15px] leading-relaxed text-white/70 sm:text-base">
                {intro}
              </p>
            )}

            <dl className="mt-9 grid grid-cols-2 border-t border-white/10">
              {specs.map(({ Icon, k, v }, i) => (
                <div
                  key={k}
                  data-reveal="up"
                  style={{ ['--d' as string]: `${120 + i * 70}ms` }}
                  className={`flex flex-col items-start gap-2.5 border-b border-white/10 py-5 sm:flex-row sm:gap-3 ${i % 2 === 0 ? 'border-r pr-3 sm:pr-5' : 'pl-4 sm:pl-6'}`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-400/10 sm:h-10 sm:w-10 text-gold-300 ring-1 ring-gold-400/35">
                    <Icon size={18} />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/50 sm:text-[11px]">{k}</dt>
                    <dd className="mt-1 text-sm font-semibold leading-snug text-white sm:text-[15px]">{v}</dd>
                  </div>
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

            {phone && tel && (
              <p data-reveal="up" style={{ ['--d' as string]: '460ms' }} className="mt-6 flex items-center gap-2 text-sm text-white/60">
                <Phone size={15} className="text-gold-400" />
                Questions? Call
                <a href={tel} className="font-semibold text-white underline-offset-4 hover:text-gold-300 hover:underline">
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
