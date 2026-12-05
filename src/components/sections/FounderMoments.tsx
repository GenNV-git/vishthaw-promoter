import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { MEDIA } from '@/lib/media';

/** Recognition and moments: award and conference photos in justified rows (each shown whole). */
export function FounderMoments() {
  const photos = MEDIA.moments;
  return (
    <section className="bg-white py-20 md:py-28">
      <Container>
        <SectionIntro center eyebrow="Recognition" title="Moments along the way" text="Industry awards, talks at real estate summits and time with guests at our sites." className="mb-12" />
        <div className="flex flex-wrap gap-3 sm:gap-4">
          {photos.map((p, i) => (
            <figure
              key={p.src}
              data-reveal="up"
              style={{ ['--d' as string]: `${(i % 3) * 80}ms`, flexGrow: p.w / p.h, flexBasis: `${Math.round((p.w / p.h) * 230)}px` }}
              className="group overflow-hidden rounded-2xl bg-navy-950 shadow-[0_18px_40px_-28px_rgba(13,40,68,0.7)]"
            >
              <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(min-width: 1024px) 45vw, 100vw" className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]" />
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
