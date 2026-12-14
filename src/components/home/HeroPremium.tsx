import Image from '@/components/ui/Img';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, CalendarCheck, MapPin, Ruler, Star } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { MEDIA } from '@/lib/media';
import { GreenParadiseLogo } from '@/components/brand/GreenParadiseLogo';

/**
 * HOME HERO (premium) - sits under the banner slider: deep navy with the
 * aerial sunset view of a Vishthaw layout across the full width on desktops
 * and shown whole under the text on phones. Serif italic for the second
 * line, a "now selling" strip with the project logo at the foot.
 */
export function HeroPremium({
  lineOne,
  lineTwo,
  subheadline,
  projectHref,
  projectName,
  plotRange,
}: {
  lineOne: string;
  lineTwo?: string;
  subheadline?: string;
  projectHref: string;
  projectName: string;
  plotRange?: string;
}) {
  const img = MEDIA.homeHero;
  const faces = MEDIA.handover.slice(0, 4);
  const short = projectName.replace(/^Vishthaw\s+/i, '');

  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      {/* The photo: a bright band under the header on phones and tablets, the
          whole background on desktops. */}
      <div className="absolute inset-x-0 top-0 -z-20 h-[300px] overflow-hidden sm:h-[430px] lg:inset-0 lg:h-auto">
        <Image src={img.src} alt={img.alt} fill sizes="100vw" className="hero-kenburns object-cover object-[68%_62%] lg:object-[50%_45%]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,26,48,0)_0%,rgba(7,26,48,0)_45%,rgba(7,26,48,0.75)_82%,rgb(7,26,48)_100%)] lg:hidden" />
        <span className="absolute right-3 top-3 rounded-md bg-navy-950/55 px-2 py-0.5 text-[11px] text-white/90 backdrop-blur lg:hidden">Artist&apos;s impression</span>
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(7,26,48,0.97)_0%,rgba(7,26,48,0.9)_34%,rgba(7,26,48,0.45)_62%,rgba(7,26,48,0.15)_100%)] lg:block"
      />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-64 bg-gradient-to-t from-navy-950 via-navy-950/70 to-transparent" />
      {/* soft gold light */}
      <div aria-hidden className="absolute -left-40 top-24 -z-10 h-[420px] w-[420px] rounded-full bg-gold-500/10 blur-[110px]" />

      <Container className="flex flex-col pb-10 pt-[268px] sm:pt-[398px] lg:min-h-[760px] lg:pb-12 lg:pt-24">
        <div className="max-w-[660px]">
          <p className="hero-in flex items-center gap-3 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-gold-400 sm:text-[13px] sm:tracking-[0.24em]">
            <span aria-hidden className="h-px w-8 bg-gold-500 sm:w-10" /> Since 2008 · DTCP approved layouts
          </p>
          <h1 className="hero-in mt-4 font-display text-[clamp(42px,6.2vw,84px)] sm:mt-6 font-semibold leading-[1.02] tracking-[-0.02em]" style={{ animationDelay: 'calc(var(--splash-delay) + 0.08s)' }}>
            {lineOne}
            {lineTwo && (
              <span className="mt-1 block font-serif font-medium italic tracking-[-0.01em] text-gold-400">{lineTwo}</span>
            )}
          </h1>
          {subheadline && (
            <p className="hero-in mt-7 max-w-xl text-[17px] leading-relaxed text-white/75 sm:text-lg" style={{ animationDelay: 'calc(var(--splash-delay) + 0.2s)' }}>
              {subheadline}
            </p>
          )}
          <div className="hero-in mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: 'calc(var(--splash-delay) + 0.3s)' }}>
            <Button href={projectHref}>
              Explore {short} <ArrowRight size={17} />
            </Button>
            <Button href="/enquire" variant="outlineLight">
              <CalendarCheck size={17} /> Book a site visit
            </Button>
          </div>
          <div className="hero-in mt-10 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ animationDelay: 'calc(var(--splash-delay) + 0.42s)' }}>
            <div className="flex -space-x-3">
              {faces.map((f, i) => (
                <span key={f.src} className="relative h-11 w-11 overflow-hidden rounded-full border-[3px] border-navy-950 bg-navy-800" style={{ zIndex: 10 - i }}>
                  <Image src={f.src} alt="" fill sizes="44px" className="object-cover" />
                </span>
              ))}
            </div>
            <div className="leading-tight">
              <p className="font-display text-xl font-semibold">2,500+ families</p>
              <p className="flex items-center gap-1 text-sm text-white/70">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={14} className="fill-gold-500 text-gold-500" />
                ))}
                <span className="ml-1">4.7 customer rating</span>
              </p>
            </div>
          </div>
        </div>

        {/* now selling */}
        <div className="hero-in mt-8 lg:mt-auto lg:pt-14" style={{ animationDelay: 'calc(var(--splash-delay) + 0.5s)' }}>
          <div className="grid overflow-hidden rounded-2xl border border-white/15 bg-white/[0.07] backdrop-blur-md sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr_auto]">
            <Link href={projectHref} className="flex items-center justify-center gap-4 px-5 py-4 sm:col-span-2 sm:justify-start lg:col-span-1 lg:px-6" aria-label={`${projectName} project page`}>
              <GreenParadiseLogo id="gpl-hero" tone="light" animated title={projectName} className="w-[210px]" />
              <span className="hidden border-l border-white/15 pl-4 text-[11px] font-semibold uppercase leading-tight tracking-[0.16em] text-gold-400 xl:block">
                Now
                <br />
                selling
              </span>
            </Link>
            {[
              { Icon: MapPin, k: 'Location', v: 'Thimmavaram, Chengalpattu' },
              { Icon: Ruler, k: 'Villa plots', v: plotRange ?? '875 – 2,400 sq ft' },
              { Icon: BadgeCheck, k: 'Approval', v: 'DTCP approved' },
            ].map(({ Icon, k, v }) => (
              <div key={k} className="flex items-center gap-3 border-t border-white/10 px-5 py-4 sm:border-l lg:border-t-0">
                <Icon size={20} className="shrink-0 text-gold-400" />
                <span className="leading-tight">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-white/55">{k}</span>
                  <span className="mt-1 block text-[15px] font-semibold">{v}</span>
                </span>
              </div>
            ))}
            <div className="flex items-center border-t border-white/10 p-3 sm:col-span-2 lg:col-span-1 lg:border-l lg:border-t-0">
              <Link
                href={projectHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-6 py-3.5 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-400"
              >
                View project <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <p className="mt-3 hidden text-right text-[11px] text-white/45 lg:block">Background: artist&apos;s impression</p>
        </div>
      </Container>
    </section>
  );
}
