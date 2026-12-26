import { FileText } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { BrochureFeature } from '@/components/brochures/BrochureFeature';
import { ProcessTimeline } from '@/components/sections/ProcessTimeline';
import { CtaBand } from '@/components/sections/CtaBand';
import { getBrochures, getProjects } from '@/lib/firebase/content';
import { brochuresForSite } from '@/lib/brochures';
import { isFirebaseConfigured } from '@/lib/firebase/client';
import { DEMO_BROCHURES, DEMO_PROJECTS, loadSettings } from '@/lib/site-data';
import { MEDIA } from '@/lib/media';
import type { Brochure, Project } from '@/lib/firebase/types';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

export const revalidate = 60;

export const metadata = pageMeta(
  'Project Brochures',
  'View and download the Green Paradise brochure: master layout, plot sizes and location advantages for Vishthaw villa plots in Chengalpattu.',
  '/brochures'
);

export default async function BrochuresPage() {
  let brochures: Brochure[] = [];
  let projects: Project[] = [];
  let loadFailed = false;

  if (isFirebaseConfigured) {
    try {
      [brochures, projects] = await Promise.all([getBrochures({ publishedOnly: true }), getProjects().catch(() => [] as Project[])]);
    } catch {
      loadFailed = true;
    }
  }
  // Until a brochure is published in Admin, show the Green Paradise brochure.
  if (!brochures.length) {
    brochures = DEMO_BROCHURES;
    if (!projects.length) projects = DEMO_PROJECTS;
  }
  const items = brochuresForSite(brochures, projects);
  const settings = await loadSettings();

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Brochures', path: '/brochures' }])} />
      <PageHeader
        breadcrumb="Brochures"
        title="Project brochures"
        description="The master layout, plot sizes and location advantages behind every Vishthaw development, in one PDF."
        image={MEDIA.brochureCover.src}
        imageSize={{ w: MEDIA.brochureCover.w, h: MEDIA.brochureCover.h }}
        imageAlt={MEDIA.brochureCover.alt}
      />

      <section className="relative overflow-hidden bg-white py-16 md:py-24">
        <div aria-hidden className="bg-dots pointer-events-none absolute -left-24 top-24 h-80 w-80 opacity-60" />
        <Container className="relative">
          <SectionIntro eyebrow="Downloads" title={items.length > 1 ? 'Choose a brochure' : 'Read the full project brochure'} text="Enter your mobile number once and the PDF opens in a new tab. We may call to answer any questions." className="mb-12" />
          {loadFailed && (
            <p className="mb-6 rounded-xl bg-gold-500/15 px-4 py-3 text-sm text-navy-900">We could not load the latest brochures just now. Please refresh, or call us for a copy.</p>
          )}
          {items.length > 0 ? (
            <div className="grid gap-8">
              {items.map((b, i) => (
                <div key={b.id} data-reveal="up" style={{ ['--d' as string]: `${i * 90}ms` }}>
                  <BrochureFeature brochure={b} />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-navy-900/20 bg-sand-100 p-10 text-center">
              <FileText size={36} className="mx-auto text-gold-600" />
              <p className="mt-3 font-semibold text-navy-900">Brochures are being updated</p>
              <p className="mt-1 text-sm text-charcoal-700">Call us and we will send the latest PDF on WhatsApp.</p>
            </div>
          )}
        </Container>
      </section>

      <ProcessTimeline />
      <CtaBand phones={settings.contact?.phones ?? []} />
    </>
  );
}
