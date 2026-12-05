import { notFound } from 'next/navigation';
import { Check } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { Faq } from '@/components/sections/Faq';
import { CtaBand } from '@/components/sections/CtaBand';
import { ToolsGrid } from '@/components/tools/ToolsGrid';
import { ToolsArt } from '@/components/tools/ToolsArt';
import { LandAreaCalculator } from '@/components/tools/LandAreaCalculator';
import { StampDutyCalculator } from '@/components/tools/StampDutyCalculator';
import { RentVsBuyCalculator } from '@/components/tools/RentVsBuyCalculator';
import { PrepaymentCalculator } from '@/components/tools/PrepaymentCalculator';
import { EligibilityCalculator } from '@/components/tools/EligibilityCalculator';
import { AffordabilityCalculator } from '@/components/tools/AffordabilityCalculator';
import { toolBySlug } from '@/lib/tools';
import { TOOL_CONTENT } from '@/lib/tools-content';
import { loadSettings } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

const CALC: Record<string, () => React.ReactElement> = {
  'land-area-calculator': () => <LandAreaCalculator />,
  'stamp-duty-calculator': () => <StampDutyCalculator />,
  'rent-vs-buy-calculator': () => <RentVsBuyCalculator />,
  'home-loan-prepayment-calculator': () => <PrepaymentCalculator />,
  'home-loan-eligibility-calculator': () => <EligibilityCalculator />,
  'home-loan-affordability-calculator': () => <AffordabilityCalculator />,
};

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(CALC).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = TOOL_CONTENT[slug];
  if (!c) return {};
  return pageMeta(c.metaTitle, c.metaDescription, `/tools/${slug}`);
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = toolBySlug(slug);
  const content = TOOL_CONTENT[slug];
  const Calc = CALC[slug];
  if (!tool || !content || !Calc) notFound();
  const settings = await loadSettings();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Calculators & Tools', path: '/tools' },
            { name: tool.title, path: tool.href },
          ]),
        ]}
      />
      <PageHeader breadcrumb={tool.title} title={tool.title} description={content.intro} visual={<ToolsArt />} />

      <section className="bg-white py-12 md:py-20">
        <Container>
          <div data-reveal="up">
            <Calc />
          </div>
        </Container>
      </section>

      <section className="bg-sand-100 py-20 md:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <div>
              <SectionIntro eyebrow="How it works" title="What goes into the numbers" />
              <ul className="mt-8 space-y-5">
                {content.how.map((h) => (
                  <li key={h.t} className="flex gap-4" data-reveal="up">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-navy-900 text-gold-400">
                      <Check size={16} strokeWidth={2.5} />
                    </span>
                    <span>
                      <span className="block font-semibold text-navy-900">{h.t}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-charcoal-700">{h.d}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionIntro eyebrow="FAQ" title="Common questions" className="mb-8" />
              <Faq items={content.faqs} />
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-20 md:py-28">
        <Container>
          <SectionIntro eyebrow="More tools" title="Other calculators" className="mb-10" />
          <ToolsGrid exclude={slug} compact />
        </Container>
      </section>

      <CtaBand phones={settings.contact?.phones ?? []} title="Want a cost sheet for a real plot?" />
    </>
  );
}
