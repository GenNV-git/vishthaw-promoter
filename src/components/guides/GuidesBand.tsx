import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { GuideCard } from '@/components/guides/GuideCard';
import { GUIDES } from '@/lib/guides';

/** HOME - the latest buyer guide as a feature card. */
export function GuidesBand() {
  const g = GUIDES[0];
  if (!g) return null;
  return (
    <section className="relative overflow-hidden bg-white py-14 md:py-24">
      <Container>
        <SectionIntro
          eyebrow="Buyer guides"
          title="Know before you buy"
          text="Plain-language guides to the questions buyers ask us on site, starting with Vastu for west-facing plots."
          center
          className="mb-8 md:mb-12"
        />
        <div data-reveal="up">
          <GuideCard guide={g} />
        </div>
      </Container>
    </section>
  );
}
