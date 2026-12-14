import Image from 'next/image';
import { LeafSprig } from '@/components/brand/Leaf';
import { ArrowRight, Check } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { MEDIA } from '@/lib/media';

const POINTS = [
  'DTCP approved layouts with clear titles',
  'Black-top roads, lights and power laid before sale',
  'Every document explained in plain words',
  'Support that continues after registration',
];

/** Company introduction: award photo on the left (shown whole), story and checklist on the right. */
export function AboutSplit({ title, text }: { title: string; text?: string }) {
  const big = MEDIA.moments[0];
  return (
    <section className="relative overflow-hidden bg-ivory-100 py-20 md:py-28">
      <LeafSprig id="about-leaf" flip className="absolute -right-3 bottom-8 w-20 opacity-25 sm:w-28" />
      <div aria-hidden className="bg-dots absolute left-0 top-10 h-64 w-64 opacity-60 [mask-image:radial-gradient(closest-side,#000,transparent)]" />
      <Container>
        <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
          {/* photo, shown whole, with a quiet gold frame offset behind it */}
          <div className="relative pb-6 pl-6 sm:pb-8 sm:pl-8">
            <span aria-hidden className="absolute bottom-0 left-0 h-[78%] w-[78%] rounded-[26px] border-2 border-gold-500/50" />
            <figure data-reveal="scale" className="relative overflow-hidden rounded-[26px] bg-white p-2 shadow-soft">
              <Image src={big.src} alt={big.alt} width={big.w} height={big.h} sizes="(min-width: 1024px) 560px, 100vw" className="h-auto w-full rounded-[20px]" />
              <figcaption className="px-3 pb-2 pt-3 text-xs text-charcoal-500">Receiving an industry award for residential layout development</figcaption>
            </figure>
          </div>

          {/* copy */}
          <div>
            <SectionIntro eyebrow="About us" title={title} text={text} />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {POINTS.map((p, i) => (
                <li key={p} data-reveal="up" style={{ ['--d' as string]: `${120 + i * 70}ms` }} className="flex items-start gap-3 rounded-xl bg-white p-3.5 text-sm font-medium text-navy-900 shadow-[0_8px_24px_-16px_rgba(13,40,68,0.35)]">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-500 text-navy-950">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <div data-reveal="up" style={{ ['--d' as string]: '420ms' }} className="mt-9 flex flex-wrap items-center gap-6">
              <Button href="/about">
                Our story <ArrowRight size={17} />
              </Button>
              <div className="flex items-center gap-3">
                <span className="relative h-12 w-12 overflow-hidden rounded-full ring-2 ring-gold-500">
                  <Image src={MEDIA.founderFace.src} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold text-navy-900">Karthikeyan K</span>
                  <span className="block text-xs text-charcoal-500">Founder & Managing Director</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
