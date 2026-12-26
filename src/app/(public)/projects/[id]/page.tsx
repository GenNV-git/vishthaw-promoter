import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from '@/components/ui/Img';
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, CalendarCheck, Compass, MapPin, MessageCircle, Phone, Route, Ruler } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { ProjectShowcaseHeader } from '@/components/projects/ProjectShowcaseHeader';
import { bannersForProject } from '@/lib/banners';
import { PageHeader } from '@/components/layout/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { DocumentsChecklist } from '@/components/sections/DocumentsChecklist';
import { CtaBand } from '@/components/sections/CtaBand';
import { AmenitiesGrid } from '@/components/sections/AmenitiesGrid';
import { LocationSection } from '@/components/sections/LocationSection';
import { PlotSizeExplorer } from '@/components/home/PlotSizeExplorer';
import { PlotPickerBanner } from '@/components/plots/PlotPickerBanner';
import { isPlot, layoutForProject, statusOf } from '@/lib/layouts';
import { videosForProject } from '@/lib/videos';
import { MediaTabs } from '@/components/videos/MediaTabs';
import { VideoShowcase } from '@/components/videos/VideoShowcase';
import { locationForProject } from '@/lib/layouts/locations';
import { LocationBoard } from '@/components/projects/LocationBoard';
import { ProjectActionBar } from '@/components/projects/ProjectActionBar';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { getBrochures } from '@/lib/firebase/content';
import { isFirebaseConfigured } from '@/lib/firebase/client';
import { brochuresForSite } from '@/lib/brochures';
import { BrochureFeature } from '@/components/brochures/BrochureFeature';
import type { BrochureListItem } from '@/components/brochures/BrochureLibrary';
import { isRender } from '@/components/projects/ProjectVisual';
import { PROJECT_EXTRAS } from '@/lib/company';
import { MEDIA, mediaFor } from '@/lib/media';
import { DEMO_BROCHURES, loadAmenities, loadProject, loadProjects, loadSettings, paragraphs, phoneLinks, STATUS_LABEL } from '@/lib/site-data';
import { pageMeta } from '@/lib/seo/root-metadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbLd, projectLd } from '@/lib/seo/structured-data';

export const revalidate = 60;

/*
 * Project pages are built once per project and served from Vercel's cache,
 * rebuilt in the background at most once a minute and straight away when
 * something is saved in Admin. Without this every visit rebuilt the page and
 * read the database again (slow, and costs grow with visitors).
 */
export const dynamicParams = true; // a project added later gets its page on its first visit
export async function generateStaticParams() {
  try {
    return (await loadProjects()).map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

// Next 15: params is a Promise and must be awaited.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await loadProject(id);
  if (!project) return { title: 'Project', robots: { index: false } };
  const where = project.location || 'Chengalpattu';
  const first = paragraphs(project.description)[0] ?? layoutForProject(project)?.overview?.[0];
  const description = (first ?? `${project.name}: villa plots by Vishthaw Promoters in ${where}.`).slice(0, 158);
  // keep the title short enough for Google (about 60 characters)
  const town = where.split(',').pop()?.trim() || where;
  const kind = project.category ? project.category.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Plots';
  const title = `${project.name} – ${kind} for Sale in ${town}`.length <= 60 ? `${project.name} – ${kind} for Sale in ${town}` : `${project.name} – ${kind} in ${town}`;
  return pageMeta(title, description, `/projects/${project.id}`, project.coverImage || undefined);
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await loadProject(id);
  if (!project) notFound();

  const [allAmenities, allProjects, settings] = await Promise.all([loadAmenities(), loadProjects(), loadSettings()]);
  const amenities = allAmenities.filter((a) => project.amenities?.includes(a.id));
  const others = allProjects.filter((p) => p.id !== project.id).slice(0, 3);

  // the brochure linked to this project in Admin -> Brochures (or one named after it)
  let brochure: BrochureListItem | undefined;
  const brochureProjects = allProjects.some((p) => p.id === project.id) ? allProjects : [project, ...allProjects];
  if (isFirebaseConfigured) {
    try {
      const brochures = brochuresForSite(await getBrochures({ publishedOnly: true }), brochureProjects);
      brochure = brochures.find((b) => b.projectId === project.id);
    } catch {
      // Extras are non-critical - the page still renders without them.
    }
  }
  // Until one is published in Admin, use the brochure that ships with the site.
  brochure ??= brochuresForSite(DEMO_BROCHURES, brochureProjects).find((b) => b.projectId === project.id);

  const plotLayout = layoutForProject(project);
  const extras = PROJECT_EXTRAS[project.id];
  const boardLocation = locationForProject(project);
  // no description yet: use the overview written from the layout plan, if there is one
  const body = paragraphs(project.description).length ? paragraphs(project.description) : plotLayout?.overview ?? [];
  const gallery = (project.galleryImages ?? []).filter(Boolean);
  const projectVideos = videosForProject(project.id);
  const phones = settings.contact?.phones ?? [];
  const { tel, wa } = phoneLinks(phones[0]);
  const status = STATUS_LABEL[project.status] ?? project.status;

  const available = plotLayout ? plotLayout.plots.filter((p) => isPlot(p) && statusOf(project.plotStatus, p.no, plotLayout) === 'available').length : null;
  const facts = [
    { Icon: Compass, k: 'Status', v: available != null ? `${status} · ${available} plots open` : status },
    extras && { Icon: Ruler, k: 'Plot sizes', v: extras.plotRange },
    extras && { Icon: Route, k: 'Roads', v: '23 – 40 ft black-top' },
    { Icon: BadgeCheck, k: 'Approval', v: 'DTCP approved' },
  ].filter(Boolean) as { Icon: typeof MapPin; k: string; v: string }[];
  const cover = mediaFor(project.coverImage);
  const banners = bannersForProject(project, plotLayout?.projectId);

  return (
    <>
      <JsonLd
        data={[
          projectLd({ ...project, description: body[0] }, boardLocation ?? undefined),
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
            { name: project.name, path: `/projects/${project.id}` },
          ]),
        ]}
      />
      {banners ? (
        <ProjectShowcaseHeader
          name={project.name}
          location={project.location}
          banners={banners.banners}
          mobile={banners.mobile}
          chips={[status, ...(project.category ? [project.category] : []), 'DTCP approved']}
        >
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="#enquire">
              <CalendarCheck size={17} /> Book a site visit
            </Button>
            {plotLayout ? (
              <Button href={`/projects/${project.id}/plots`} variant="outlineDark">
                Choose a plot in 3D <ArrowRight size={17} />
              </Button>
            ) : (
              <Button href="#brochure" variant="outlineDark">
                Get the brochure <ArrowRight size={17} />
              </Button>
            )}
          </div>
        </ProjectShowcaseHeader>
      ) : (
        <PageHeader
          breadcrumb={project.name}
          title={project.name}
          description={project.location}
          image={project.coverImage || MEDIA.entrance.src}
          imageSize={cover ? { w: cover.w, h: cover.h } : { w: 1600, h: 1000 }}
          imageAlt={isRender(project.coverImage) ? `${project.name}, artist's impression` : project.name}
        >
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-md bg-gold-500 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-navy-950">
              <span className="h-1.5 w-1.5 rounded-full bg-navy-950" /> {status}
            </span>
            {project.category && <span className="rounded-md bg-navy-900/[0.06] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-navy-900">{project.category}</span>}
            <span className="rounded-md bg-navy-900/[0.06] px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-navy-900">DTCP approved</span>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button href="#enquire">
              <CalendarCheck size={17} /> Book a site visit
            </Button>
            {plotLayout ? (
              <Button href={`/projects/${project.id}/plots`} variant="outlineDark">
                Choose a plot in 3D <ArrowRight size={17} />
              </Button>
            ) : (
              <Button href="#brochure" variant="outlineDark">
                Get the brochure <ArrowRight size={17} />
              </Button>
            )}
          </div>
        </PageHeader>
      )}

      {/* facts */}
      <div className="relative z-10 -mt-6">
        <Container>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {facts.map(({ Icon, k, v }) => (
              <div key={k} className="flex flex-col gap-2.5 rounded-2xl bg-white p-4 shadow-[0_16px_36px_-24px_rgba(13,40,68,0.6)] ring-1 ring-navy-900/10 sm:flex-row sm:items-start sm:gap-3 sm:p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-900 text-gold-400 sm:h-10 sm:w-10">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs text-charcoal-500">{k}</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-navy-900 sm:text-[15px]">{v}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Container>
      </div>

      {boardLocation && <LocationBoard name={project.name} location={boardLocation} projectId={project.id} phone={phones[0]} />}

      {plotLayout && (
        <section className="bg-white pt-12 md:pt-16">
          <Container>
            <PlotPickerBanner projectId={project.id} layout={plotLayout} />
          </Container>
        </section>
      )}

      {/* overview + enquiry */}
      <section className="bg-white py-16 md:py-24">
        <Container>
          <div className="grid gap-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-14">
            <div className="min-w-0">
              <SectionIntro eyebrow="Overview" title={`About ${project.name.replace(/^Vishthaw\s+/i, '')}`} />
              <div className="mt-6 space-y-5">
                {body.length > 0 ? (
                  body.map((t, i) => (
                    <p key={i} data-reveal="up" className={i === 0 ? 't-lead text-charcoal-900' : 'leading-relaxed text-charcoal-700'}>
                      {t}
                    </p>
                  ))
                ) : (
                  <p className="leading-relaxed text-charcoal-700">
                    Full details for {project.name} are on the way. Call us or request a call back and we will share the layout plan, plot sizes and prices.
                  </p>
                )}
              </div>

              {/* gallery: every photo at its own shape, plus the project's videos */}
              {(gallery.length > 0 || projectVideos) && (
                <div className="mt-14">
                  <h3 className="font-display text-2xl font-semibold text-navy-900">{projectVideos ? 'Gallery' : 'Photo gallery'}</h3>
                  <p className="mt-1 text-sm text-charcoal-500">
                    {projectVideos ? 'Real photos and videos from the site' : 'Real photos from the site'}, plus the brochure&apos;s artist&apos;s impression.
                  </p>
                  {(() => {
                    const photos = (
                      <div className="columns-2 gap-3 sm:gap-4 [&>*]:mb-3 sm:[&>*]:mb-4">
                        {gallery.map((src, i) => {
                          const m = mediaFor(src);
                          return (
                            <figure key={src + i} data-reveal="up" style={{ ['--d' as string]: `${(i % 2) * 90}ms` }} className="group relative break-inside-avoid overflow-hidden rounded-2xl bg-sand-100 ring-1 ring-navy-900/10">
                              {isRender(src) && (
                                <span className="absolute right-2.5 top-2.5 z-10 rounded-md bg-navy-950/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">Artist&apos;s impression</span>
                              )}
                              <Image
                                src={src}
                                alt={m?.alt ?? (isRender(src) ? `${project.name}, artist's impression` : `${project.name}, photo ${i + 1}`)}
                                width={m?.w ?? 1200}
                                height={m?.h ?? 900}
                                sizes="(max-width: 1024px) 50vw, 380px"
                                className="h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"
                              />
                            </figure>
                          );
                        })}
                      </div>
                    );
                    if (!projectVideos) return <div className="mt-6">{photos}</div>;
                    return (
                      <div className="mt-6">
                        <MediaTabs photos={gallery.length > 0 ? photos : <p className="text-sm text-charcoal-500">Photos coming soon.</p>} videos={<VideoShowcase videos={projectVideos} layout="stacked" placement="project_gallery" />} />
                      </div>
                    );
                  })()}
                </div>
              )}

              {brochure && (
                <div id="brochure" className="mt-14 scroll-mt-28">
                  <BrochureFeature brochure={brochure} compact />
                </div>
              )}
            </div>

            {/* sticky enquiry */}
            <aside id="enquire" className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
              <EnquiryForm
                projects={allProjects.map((p) => ({ id: p.id, name: p.name }))}
                defaultProjectId={project.id}
                source="enquire"
                title={`Visit ${project.name.replace(/^Vishthaw\s+/i, '')}`}
                subtitle="Leave your number and we will call to fix a time that suits you."
              />
              {tel && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <a href={tel} className="flex items-center justify-center gap-2 rounded-lg border-2 border-brand-600 bg-white py-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-600 hover:text-white">
                    <Phone size={16} /> Call
                  </a>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] py-3 text-sm font-semibold text-white">
                    <MessageCircle size={16} /> WhatsApp
                  </a>
                </div>
              )}
              <Link href="/emi-calculator" className="group mt-3 flex items-center justify-between rounded-2xl border border-navy-900/10 bg-sand-100 px-5 py-4 transition-colors hover:border-brand-600/40">
                <span>
                  <span className="block text-sm font-semibold text-navy-900">Estimate your EMI</span>
                  <span className="mt-0.5 block text-xs text-charcoal-500">Monthly instalment, interest and yearly breakdown</span>
                </span>
                <ArrowUpRight size={18} className="text-gold-600 transition-transform group-hover:rotate-45" />
              </Link>
            </aside>
          </div>
        </Container>
      </section>

      {amenities.length > 0 && (
        <AmenitiesGrid amenities={amenities} eyebrow="Amenities" title={`Amenities at ${project.name.replace(/^Vishthaw\s+/i, '')}`} text="Everything below is part of the layout, so you can start building as soon as your plans are ready." autoplay leaf={/green paradise/i.test(project.name)} />
      )}

      {!boardLocation && extras && <LocationSection />}

      {/* plot sizes */}
      <section className="bg-white py-20 md:py-28">
        <Container>
          <SectionIntro eyebrow="Plot sizes" title="Find the plot size that fits your plans" text={`Compare sizes across the ${extras?.plotRange ?? ''} range in the units used in Tamil Nadu land deals, drawn to scale.`} className="mb-12" />
          <div data-reveal="up">
            <PlotSizeExplorer />
          </div>
        </Container>
      </section>

      <DocumentsChecklist />

      {others.length > 0 && (
        <section className="bg-ivory-100 py-20 md:py-28">
          <Container>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionIntro eyebrow="More projects" title="More from Vishthaw" />
              <Link href="/projects" className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-600">
                All projects <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" />
              </Link>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <section className="bg-white pt-12">
        <Container>
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:text-brand-700">
            <ArrowLeft size={16} /> Back to all projects
          </Link>
        </Container>
      </section>
      <CtaBand phones={phones} title={`See ${project.name.replace(/^Vishthaw\s+/i, '')} for yourself`} />
      <ProjectActionBar
        projectId={project.id}
        projectName={project.name}
        logo={boardLocation?.logo}
        brochure={brochure}
        phone={phones[0]}
        email={settings.contact?.email}
      />
    </>
  );
}
