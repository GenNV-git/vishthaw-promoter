import Image from 'next/image';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { MEDIA } from '@/lib/media';

/** HAPPY FAMILIES - real registration-day photos, each shown at its own shape. */
export function FamiliesGallery() {
  const photos = MEDIA.handover;
  return (
    <section id="families" className="relative overflow-hidden bg-white py-20 md:py-28">
      <Container>
        <SectionIntro
          center
          accent
          eyebrow="Testimonials"
          title="Trusted by Thousands of Families"
          text="No stock photos here: these are Vishthaw buyers on registration day, receiving the documents for their own plots."
        />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-3">
          {photos.map((p, i) => (
            <figure
              key={p.src}
              data-reveal="up"
              style={{ ['--d' as string]: `${(i % 3) * 90}ms` }}
              className="group overflow-hidden rounded-[14px] bg-white p-1 shadow-[0_16px_36px_-26px_rgba(13,40,68,0.7)] ring-1 ring-navy-900/10 sm:rounded-[20px] sm:p-1.5"
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={p.w}
                height={p.h}
                sizes="(min-width: 1024px) 390px, 50vw"
                className="h-auto w-full rounded-[10px] sm:rounded-[15px] transition-transform duration-700 group-hover:scale-[1.02]"
              />
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
