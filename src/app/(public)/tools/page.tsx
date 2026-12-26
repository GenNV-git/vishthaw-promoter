import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { CtaBand } from '@/components/sections/CtaBand';
import { ToolsGrid } from '@/components/tools/ToolsGrid';
import { ToolsArt } from '@/components/tools/ToolsArt';
import { loadSettings } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

export const metadata = pageMeta(
  'Calculators & Tools for Plot and Home Buyers',
  'Free land area, stamp duty, home loan EMI, rent vs buy, prepayment, eligibility and affordability calculators for buyers in Tamil Nadu.',
  '/tools'
);

export default async function ToolsPage() {
  const settings = await loadSettings();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }])} />
      <PageHeader
        breadcrumb="Calculators & Tools"
        title="Calculators & tools"
        description="Plan your purchase with the same numbers our team uses: land area, stamp duty, loan EMI and how much you can afford."
        visual={<ToolsArt />}
      />
      <section className="bg-white py-16 md:py-24">
        <Container>
          <SectionIntro eyebrow="Seven free tools" title="Work out the numbers before you visit" text="Everything runs in your browser. Nothing you type is sent to us." className="mb-12" />
          <ToolsGrid />
        </Container>
      </section>
      <CtaBand phones={settings.contact?.phones ?? []} title="Want a cost sheet for a real plot?" />
    </>
  );
}
