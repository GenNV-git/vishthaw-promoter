import Image from '@/components/ui/Img';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { FOUNDER } from '@/lib/founder';
import { StarScatter } from '@/components/brand/StarScatter';

/**
 * About page: the way into the Founder page (it is not in the main menu).
 * A navy panel like the closing call to action, with his cut-out portrait
 * standing on a gold arch.
 */
export function FounderInvite() {
  const p = FOUNDER.portrait;
  return (
    <section className="bg-white pb-6 pt-4 md:pb-10">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-br from-navy-900 via-navy-950 to-navy-950 text-white shadow-[0_40px_80px_-40px_rgba(13,40,68,0.8)]">
          <StarScatter tone="light" seed={13} className="absolute inset-0 -z-10" />
          <div aria-hidden className="absolute -left-20 -top-24 -z-10 h-72 w-72 rounded-full border-[36px] border-white/[0.06]" />
          <div aria-hidden className="absolute -bottom-24 right-[18%] -z-10 h-72 w-72 rounded-full bg-gold-500/25 blur-3xl" />

          <div className="grid items-end gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div className="px-6 pt-10 sm:px-12 sm:pt-12 lg:py-16">
              <p data-reveal="up" className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.2em] text-gold-400 sm:text-[13px] sm:tracking-[0.22em]">
                <span aria-hidden className="h-px w-10 bg-gold-500" /> Meet our founder
              </p>
              <h2 data-reveal="up" style={{ ['--d' as string]: '60ms' }} className="h-section mt-5 text-white">
                {FOUNDER.name}, <span className="font-serif italic text-gold-400">in his own words</span>
              </h2>
              <p data-reveal="up" style={{ ['--d' as string]: '120ms' }} className="t-lead mt-5 max-w-xl text-white/80">
                Follow his journey from the first layout in 2008 to 33+ projects today, watch his videos on land and approvals, and see the values behind every Vishthaw project.
              </p>
              <div data-reveal="up" style={{ ['--d' as string]: '180ms' }} className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row">
                <Button href="/founder" variant="gold">
                  Visit the founder page <ArrowRight size={17} />
                </Button>
                <Button href="/founder#insights" variant="outlineLight">
                  <PlayCircle size={17} /> Watch his videos
                </Button>
              </div>
            </div>

            <div className="relative mx-auto mt-8 w-[82%] max-w-[300px] self-end sm:max-w-[360px] lg:mr-8 lg:mt-0 lg:w-full lg:max-w-[400px]">
              <span aria-hidden className="absolute bottom-0 left-1/2 aspect-square w-[86%] -translate-x-1/2 rounded-t-full bg-gradient-to-b from-white/[0.10] to-white/[0.02]" />
              <span aria-hidden className="absolute bottom-0 left-1/2 aspect-square w-[86%] -translate-x-1/2 rounded-t-full border-2 border-b-0 border-gold-500/60 [transform:translate(-50%,-12px)]" />
              <Image
                src={p.src}
                alt={`${FOUNDER.name}, ${FOUNDER.role}`}
                width={p.w}
                height={p.h}
                sizes="(min-width: 1024px) 400px, 80vw"
                className="relative mx-auto h-auto w-[88%]"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
