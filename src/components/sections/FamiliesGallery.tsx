import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { FamiliesSlideshow, type Slide } from '@/components/sections/FamiliesSlideshow';
import { MEDIA } from '@/lib/media';

/* Where to anchor each older 2.24:1 photo when it is cropped to 16:9, so nobody is cut off. */
const HANDOVER_POS = ['50% 50%', '50% 50%', '45% 50%', '50% 50%', '45% 50%', '35% 50%'];

/** HAPPY FAMILIES - real registration-day photos as an auto-playing slideshow. */
export function FamiliesGallery() {
  const slides: Slide[] = [
    ...MEDIA.registration.map((m) => ({ ...m, caption: 'Documents in hand at the Chengalpattu registration office' })),
    ...MEDIA.handover.map((m, i) => ({ ...m, pos: HANDOVER_POS[i], caption: 'A Vishthaw family receives the documents for their plot' })),
  ];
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
      </Container>
      <div data-reveal="up" className="relative mt-10 sm:mt-14">
        <FamiliesSlideshow slides={slides} />
      </div>
    </section>
  );
}
