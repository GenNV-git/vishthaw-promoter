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
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p, i) => (
            <figure
              key={p.src}
              data-reveal="up"
              style={{ ['--d' as string]: `${(i % 3) * 90}ms` }}
              className="group overflow-hidden rounded-[20px] bg-white p-1.5 shadow-[0_16px_36px_-26px_rgba(13,40,68,0.7)] ring-1 ring-navy-900/10"
            >
              <Image
                src={p.src}
                alt={p.alt}
                width={p.w}
                height={p.h}
                sizes="(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full rounded-[15px] transition-transform duration-700 group-hover:scale-[1.02]"
              />
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
