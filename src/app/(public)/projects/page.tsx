import { PageHeader } from '@/components/layout/PageHeader';
import { FeaturedProject } from '@/components/sections/FeaturedProject';
import { CompletedProjects } from '@/components/sections/CompletedProjects';
import { LocationSection } from '@/components/sections/LocationSection';
import { CtaBand } from '@/components/sections/CtaBand';
import { ProjectSpotlight } from '@/components/projects/ProjectSpotlight';
import { ProjectsBrowser } from '@/components/projects/ProjectsBrowser';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { isPlot, layoutForProject } from '@/lib/layouts';
import { locationForProject } from '@/lib/layouts/locations';
import { PROJECT_EXTRAS, STATS } from '@/lib/company';
import { MEDIA } from '@/lib/media';
import { loadProjects, loadSettings, paragraphs } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/structured-data';

export const revalidate = 60;

export const metadata = pageMeta(
  'Villa Plot Projects in Chengalpattu',
  'DTCP approved villa plot layouts by Vishthaw Promoters: Green Paradise near GST Road, Chengalpattu, and 20 completed projects since 2008.',
  '/projects'
);

export default async function ProjectsPage() {
  const [projects, settings] = await Promise.all([loadProjects(), loadSettings()]);
  const open = projects.filter((p) => p.status !== 'completed');
  const lead = open[0];
  const others = open.slice(1);
  const spot = projects.find((p) => layoutForProject(p));
  const spotLayout = layoutForProject(spot);

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }])} />
      <PageHeader
        breadcrumb="Projects"
        title="Our projects"
        description="DTCP approved villa plot layouts with black-top roads, street lights and electricity in place, and 33+ projects completed since 2008."
        image={MEDIA.homeHero.src}
        imageSize={{ w: MEDIA.homeHero.w, h: MEDIA.homeHero.h }}
        imageAlt={MEDIA.homeHero.alt}
        imageOnPhones={false}
      >
        <dl className="mt-8 flex flex-wrap gap-3">
          {[
            { k: 'Open for booking', v: open.length },
            { k: 'Projects delivered', v: `${STATS[1].value}+` },
            { k: 'Largest project', v: `${STATS[3].value} ac` },
          ].map((x) => (
            <div key={x.k} className="rounded-2xl bg-white px-5 py-3 shadow-[0_10px_24px_-18px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/10">
              <dd className="font-display text-3xl font-semibold leading-none text-navy-900">{x.v}</dd>
              <dt className="mt-1 text-xs text-charcoal-700">{x.k}</dt>
            </div>
          ))}
        </dl>
      </PageHeader>

      {lead && (
        <FeaturedProject
          id={lead.id}
          name={lead.name}
          location={lead.location}
          intro={paragraphs(lead.description)[0]}
          plotRange={PROJECT_EXTRAS[lead.id]?.plotRange ?? 'Ask for plot sizes'}
          phone={settings.contact?.phones?.[0]}
          headingFirst
        />
      )}

      {others.length > 0 && (
        <section className="bg-white py-20 md:py-24">
          <Container>
            <SectionIntro eyebrow="More projects" title="Also open for booking" />
            <div className="mt-10">
              <ProjectsBrowser projects={others} />
            </div>
          </Container>
        </section>
      )}

      {spot && spotLayout && (
        <ProjectSpotlight projectId={spot.id} name={spot.name} plots={spotLayout.plots.filter(isPlot).length} siteAreaSqm={spotLayout.siteAreaSqm} location={locationForProject(spot)} />
      )}

      <CompletedProjects initial={20} tone="light" />
      <LocationSection />
      <CtaBand phones={settings.contact?.phones ?? []} />
    </>
  );
}
