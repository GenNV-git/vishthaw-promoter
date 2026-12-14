import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { GuideCard } from '@/components/guides/GuideCard';
import { GUIDES } from '@/lib/guides';

/** HOME - the latest buyer guide as a feature card. */
export function GuidesBand() {
  const g = GUIDES[0];
  if (!g) return null;
  return (
    <section className="relative overflow-hidden bg-white py-20 md:py-28">
      <Container>
        <SectionIntro
          eyebrow="Buyer guides"
          title="Know before you buy"
          text="Plain-language guides to the questions buyers ask us on site, starting with Vastu for west-facing plots."
          className="mb-10 md:mb-12"
        />
        <div data-reveal="up">
          <GuideCard guide={g} />
        </div>
      </Container>
    </section>
  );
}
