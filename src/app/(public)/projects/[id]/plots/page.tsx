import { notFound } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { GridPattern } from '@/components/graphics/GridPattern';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { CtaBand } from '@/components/sections/CtaBand';
import Image from '@/components/ui/Img';
import Link from 'next/link';
import { PlotBooking } from '@/components/plots/PlotBooking';
import { isPlot, layoutForProject, sqft, statusOf } from '@/lib/layouts';
import { loadProject, loadProjects, loadSettings } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';
import { mediaFor } from '@/lib/media';

export const revalidate = 60;

/* Built once per project with a layout and served from the cache (see the project page). */
export const dynamicParams = true;
export async function generateStaticParams() {
  try {
    return (await loadProjects()).filter((p) => layoutForProject(p)).map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await loadProject(id);
  if (!project) return { title: 'Choose your plot', robots: { index: false } };
  return pageMeta(
    `${project.name} 3D Plot Layout – Choose Your Plot`,
    `Explore the ${project.name} layout in 3D, see every plot’s size, area and facing, check which plots are available and send a booking request.`,
    `/projects/${project.id}/plots`
  );
}

export default async function PlotsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await loadProject(id);
  const layout = layoutForProject(project);
  if (!project || !layout) notFound();

  const settings = await loadSettings();
  const hero = mediaFor(layout.heroImage || project.coverImage);
  const heroSize = hero ? { w: hero.w, h: hero.h } : undefined;
  const plotsOnly = layout.plots.filter(isPlot);
  const available = plotsOnly.filter((p) => statusOf(project.plotStatus, p.no, layout) === 'available').length;
  const sizes = plotsOnly.map((p) => sqft(p.areaSqm));
  const facts = [
    { k: 'Site area', v: `${layout.siteAreaSqm.toLocaleString('en-IN')} m²` },
    { k: 'Plots', v: String(plotsOnly.length) },
    { k: 'Plot sizes', v: `≈ ${Math.min(...sizes).toLocaleString('en-IN')}–${Math.max(...sizes).toLocaleString('en-IN')} sq ft` },
    ...layout.facts,
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' },
          { name: project.name, path: `/projects/${project.id}` },
          { name: 'Choose your plot', path: `/projects/${project.id}/plots` },
        ])}
      />
      <PageHeader
        breadcrumb={`${project.name} plots`}
        title="Choose your plot"
        description={`Walk around ${project.name} in 3D, compare plot sizes and facing, and send a booking request in a minute.`}
        image={layout.heroImage || project.coverImage}
        imageSize={heroSize}
        imageAlt={`${project.name} master layout in 3D`}
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <span className="rounded-md bg-gold-500 px-4 py-2 text-xs font-semibold text-navy-950">
            {available} of {plotsOnly.length} plots available
          </span>
          {project.location && (
            <span className="rounded-md border border-navy-900/15 bg-white px-4 py-2 text-xs font-medium text-navy-900">
              {project.location}
            </span>
          )}
        </div>
      </PageHeader>

      <section id="PLOT-BOOKING" className="relative isolate overflow-hidden bg-navy-950 py-10 md:py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="orb absolute -left-40 top-20 h-[460px] w-[460px] rounded-full bg-gold-500/15 blur-[120px]" />
          <div className="orb slow absolute -right-32 bottom-10 h-[500px] w-[500px] rounded-full bg-[#106cb6]/20 blur-[130px]" />
          <GridPattern className="text-ivory-100/[0.03]" id="plots-grid" />
        </div>
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-8">
          <PlotBooking layout={layout} projectId={project.id} plotStatus={project.plotStatus} />
        </div>
      </section>

      <section className="bg-ivory-100 py-16 md:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <SectionIntro title="About this layout" text={`Measurements are taken from the ${layout.source}.`} />
            </div>
            <div>
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-navy-900/10 bg-navy-900/10 sm:grid-cols-3">
                {facts.map((f) => (
                  <div key={f.k} className="bg-white p-5">
                    <dt className="text-xs text-charcoal-500">{f.k}</dt>
                    <dd className="mt-1 font-display text-xl text-navy-900">{f.v}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-6 space-y-2 text-sm leading-relaxed text-charcoal-700">
                {layout.reserved.map((r) => (
                  <li key={r.key}>• {r.label}</li>
                ))}
                {layout.notes?.map((n) => (
                  <li key={n}>• {n}</li>
                ))}
                <li>• Plot areas are worked out from the plan&apos;s dimensions and rounded. The registered documents are final.</li>
                <li>• A booking request is confirmed only after our team calls you. No payment is taken online.</li>
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <CtaBand phones={settings.contact?.phones ?? []} title={`Come and walk ${project.name}`} />
    </>
  );
}
