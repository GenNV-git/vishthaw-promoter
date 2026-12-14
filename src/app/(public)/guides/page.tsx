import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { GuideCard } from '@/components/guides/GuideCard';
import { VastuCompass } from '@/components/guides/VastuDiagrams';
import { GUIDES } from '@/lib/guides';
import { pageMeta } from '@/lib/seo/root-metadata';

export const metadata = pageMeta(
  'Buyer guides',
  'Plain-language guides for plot buyers from Vishthaw Promoters: Vastu for west-facing homes and plots, and more.',
  '/guides'
);

export default function GuidesPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Guides"
        title="Buyer guides"
        description="The questions buyers ask us on site, answered in plain words: Vastu, documents, loans and planning your home."
        visual={<VastuCompass className="mx-auto h-auto w-full max-w-[340px]" />}
      />
      <section className="bg-white py-16 md:py-24">
        <Container className="space-y-8">
          {GUIDES.map((g) => (
            <GuideCard key={g.slug} guide={g} headingLevel="h2" />
          ))}
        </Container>
      </section>
    </>
  );
}
