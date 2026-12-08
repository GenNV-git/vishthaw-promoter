import Image from 'next/image';
import { ArrowRight, Instagram, Quote } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { Button } from '@/components/ui/Button';
import { FOUNDER_HANDLE, FOUNDER_INSTAGRAM } from '@/lib/founder';
import { FOUNDER_MESSAGE } from '@/lib/company';
import { MEDIA } from '@/lib/media';

const PRINCIPLES = ['Legal clarity first', 'Planned, not random', 'With you after the sale'];

/** FOUNDER - portrait shown whole on a blue panel, with the founder's message. */
export function FounderBlock({ full = false }: { full?: boolean }) {
  const img = MEDIA.founderPortrait;
  const message = full ? FOUNDER_MESSAGE : FOUNDER_MESSAGE.slice(0, 2);
  return (
    <section id="founder" className="relative overflow-hidden bg-ivory-100 py-20 md:py-28">
      <div aria-hidden className="bg-chevrons absolute inset-y-0 right-0 w-1/2 [mask-image:linear-gradient(to_left,#000,transparent)]" />
      <Container className="relative">
        <div className="grid items-center gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          {/* portrait */}
          <div className="relative mx-auto w-full max-w-[400px]">
            <div aria-hidden className="absolute -bottom-5 -right-5 left-8 top-8 rounded-[30px] bg-gradient-to-br from-navy-900 to-navy-950" />
            <div aria-hidden className="bg-dots-gold absolute -left-5 -top-5 h-24 w-24 rounded-lg" />
            <figure data-reveal="scale" className="relative overflow-hidden rounded-[26px] bg-navy-900 shadow-soft">
              <Image src={img.src} alt={img.alt} width={img.w} height={img.h} sizes="(min-width: 1024px) 420px, 90vw" className="h-auto w-full" />
              <figcaption className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 px-5 py-4 text-center backdrop-blur">
                <span className="block font-display text-xl font-semibold text-navy-900">Karthikeyan K</span>
                <span className="mt-0.5 block text-xs font-medium uppercase tracking-[0.14em] text-charcoal-500">Founder & Managing Director</span>
              </figcaption>
            </figure>
          </div>

          {/* message */}
          <div>
            <SectionIntro eyebrow="Founder's message" title="Why I started Vishthaw in 2008" />
            <blockquote data-reveal="up" className="relative mt-8 rounded-[22px] bg-white p-6 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.6)] sm:p-8">
              <Quote aria-hidden size={40} className="absolute -top-5 left-6 rounded-xl bg-gold-500 p-2 text-navy-950" />
              <p className="font-serif text-xl font-medium italic leading-snug text-navy-900 sm:text-[26px]">
                Land is not just an asset, it is a legacy. My responsibility is to make that legacy strong, secure and meaningful.
              </p>
            </blockquote>
            <div className="mt-7 space-y-4">
              {message.map((p, i) => (
                <p key={i} data-reveal="up" style={{ ['--d' as string]: `${100 + i * 80}ms` }} className="leading-relaxed text-charcoal-700">
                  {p}
                </p>
              ))}
            </div>
            <ul data-reveal="up" className="mt-7 flex flex-wrap gap-2">
              {PRINCIPLES.map((p, i) => (
                <li key={p} className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-navy-900 ring-1 ring-navy-900/10">
                  <span className="grid h-5 w-5 place-items-center rounded bg-gold-500 text-[11px] font-bold text-navy-950">{i + 1}</span>
                  {p}
                </li>
              ))}
            </ul>
            <div data-reveal="up" className="mt-9 flex flex-wrap gap-3">
              <Button href="/founder">
                Read his story <ArrowRight size={17} />
              </Button>
              <Button href={FOUNDER_INSTAGRAM} external variant="outlineDark">
                <Instagram size={17} /> @{FOUNDER_HANDLE}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
