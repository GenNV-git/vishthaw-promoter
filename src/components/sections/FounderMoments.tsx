import Image from '@/components/ui/Img';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { MEDIA } from '@/lib/media';

/** Recognition and moments: award and conference photos in justified rows (each shown whole). */
export function FounderMoments() {
  const photos = MEDIA.moments;
  return (
    <section className="bg-white py-20 md:py-28">
      <Container>
        <SectionIntro center eyebrow="Recognition" title="Moments along the way" text="Industry awards, talks at real estate summits and time with guests at our sites." className="mb-10 sm:mb-12" />
        <div className="flex flex-wrap gap-2.5 [--row:96px] sm:gap-4 sm:[--row:230px]">
          {photos.map((p, i) => (
            <figure
              key={p.src}
              data-reveal="up"
              style={{ ['--d' as string]: `${(i % 3) * 80}ms`, flexGrow: p.w / p.h, flexBasis: `calc(${(p.w / p.h).toFixed(3)} * var(--row))` }}
              className="group overflow-hidden rounded-xl bg-sand-100 sm:rounded-2xl shadow-[0_18px_40px_-28px_rgba(13,40,68,0.7)]"
            >
              <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(min-width: 1024px) 45vw, (min-width: 640px) 60vw, 50vw" className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]" />
            </figure>
          ))}
          {/* keeps the last row from stretching one photo across the page */}
          <span aria-hidden className="h-0" style={{ flexGrow: 3, flexBasis: 0 }} />
        </div>
      </Container>
    </section>
  );
}
