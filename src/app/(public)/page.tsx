import Link from 'next/link';
import { ArrowUpRight, MapPin, Navigation, Phone, Mail } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Button } from '@/components/ui/Button';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { HeroPremium } from '@/components/home/HeroPremium';
import { HomeBanner } from '@/components/home/HomeBanner';
import { GuidesBand } from '@/components/guides/GuidesBand';
import { ToolsGrid } from '@/components/tools/ToolsGrid';
import { StatsBar } from '@/components/sections/StatsBar';
import { AboutSplit } from '@/components/sections/AboutSplit';
import { FeaturedProject } from '@/components/sections/FeaturedProject';
import { AmenitiesGrid } from '@/components/sections/AmenitiesGrid';
import { LocationSection } from '@/components/sections/LocationSection';
import { WhyChoose } from '@/components/sections/WhyChoose';
import { CompletedProjects } from '@/components/sections/CompletedProjects';
import { FounderBlock } from '@/components/sections/FounderBlock';
import { FamiliesGallery } from '@/components/sections/FamiliesGallery';
import { ProcessTimeline } from '@/components/sections/ProcessTimeline';
import { FaqBlock } from '@/components/sections/FaqBlock';
import { CtaBand } from '@/components/sections/CtaBand';
import { layoutForProject } from '@/lib/layouts';
import { PlotPickerShowcase } from '@/components/plots/PlotPickerShowcase';
import { ProjectVideoSection } from '@/components/videos/ProjectVideoSection';
import { HOME_VIDEOS } from '@/lib/videos';
import { BRANCH_OFFICE, GREEN_PARADISE_DIRECTIONS_URL, PROJECT_EXTRAS } from '@/lib/company';
import { loadAmenities, loadProjects, loadSettings, paragraphs, phoneLinks } from '@/lib/site-data';

export const revalidate = 60;

// Home uses the site-wide default title and description (see lib/seo/root-metadata.ts).
export const metadata = { alternates: { canonical: '/' } };

/** Splits "Building Trust. Creating Future." into two lines. */
function splitHeadline(text: string) {
  const parts = text.match(/[^.!?]+[.!?]?/g)?.map((p) => p.trim()).filter(Boolean) ?? [text];
  if (parts.length < 2) return [text, ''];
  return [parts[0], parts.slice(1).join(' ')];
}

export default async function HomePage() {
  const [settings, projects, amenities] = await Promise.all([loadSettings(), loadProjects(), loadAmenities()]);

  const [lineOne, lineTwo] = splitHeadline(settings.heroHeadline || 'Building Trust. Creating Future.');
  const open = projects.filter((p) => p.status !== 'completed');
  const lead = open[0] ?? projects[0];
  const extras = lead ? PROJECT_EXTRAS[lead.id] : undefined;
  const aboutIntro = paragraphs(settings.aboutText)[0];
  const phones = settings.contact?.phones ?? [];
  const address = settings.contact?.address;
  const pickerProject = projects.find((p) => layoutForProject(p));
  const pickerLayout = layoutForProject(pickerProject);
  const visit = [
    { k: 'Site', v: 'Green Paradise, Sri Ramakrishna Nagar, Thimmavaram, Chengalpattu' },
    { k: address ? 'Branch office' : 'Office', v: BRANCH_OFFICE },
    ...(address ? [{ k: 'Head office', v: address }] : []),
  ];

  return (
    <>
      <HomeBanner projectHref={lead ? `/projects/${lead.id}` : '/projects'} />

      {lead && (
        <FeaturedProject
          id={lead.id}
          name={lead.name}
          location={lead.location}
          intro={paragraphs(lead.description)[0]}
          plotRange={extras?.plotRange ?? '875 – 2,400 sq ft'}
          phone={phones[0]}
        />
      )}

      <AboutSplit title={settings.aboutTitle || 'About Vishthaw Promoters'} text={aboutIntro} />

      <GuidesBand />

      <HeroPremium
        lineOne={lineOne}
        lineTwo={lineTwo}
        subheadline={settings.heroSubheadline}
        projectHref={lead ? `/projects/${lead.id}` : '/projects'}
        projectName={lead?.name ?? 'Vishthaw Green Paradise'}
        plotRange={extras?.plotRange}
      />
      <StatsBar />

      {pickerProject && pickerLayout && (
        <PlotPickerShowcase projectId={pickerProject.id} layout={pickerLayout} plotStatus={pickerProject.plotStatus} />
      )}

      <ProjectVideoSection videos={HOME_VIDEOS} projectHref={`/projects/${HOME_VIDEOS.featured.projectSlug}`} />
      <AmenitiesGrid amenities={amenities} max={8} />
      <LocationSection compact />
      <WhyChoose phone={phones[0]} />
      <CompletedProjects initial={8} tone="light" />
      <FounderBlock />
      <FamiliesGallery />

      {/* ======================== CALCULATORS & TOOLS ======================== */}
      <section className="relative overflow-hidden bg-sand-100 py-20 md:py-28">
        <Container>
          <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionIntro
              eyebrow="Plan your purchase"
              title="Calculators & tools"
              text="Land area, stamp duty, loan EMI and what you can afford: the numbers buyers ask us about most, free and private."
            />
            <Link
              href="/tools"
              data-reveal="up"
              className="group inline-flex shrink-0 items-center gap-2 self-start rounded-lg border-2 border-brand-600 bg-white px-5 py-2.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-600 hover:text-white md:self-auto"
            >
              All tools <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" />
            </Link>
          </div>
          <ToolsGrid dense />
        </Container>
      </section>

      <ProcessTimeline />
      <FaqBlock phone={phones[0]} />

      {/* ============================== VISIT ============================== */}
      {settings.contact?.mapEmbedUrl && (
        <section className="bg-white pt-20 md:pt-28">
          <Container>
            <div className="grid overflow-hidden rounded-[28px] border border-navy-900/10 bg-white shadow-soft lg:grid-cols-[0.9fr_1.1fr]">
              <div className="relative p-7 sm:p-10 lg:p-12">
                <div className="relative">
                  <SectionIntro eyebrow="Visit us" title="Walk the layout with us" text="Meet us at the Green Paradise entrance arch, or drop in at one of our offices. Call ahead and we will be there." />
                  <ul className="mt-8 space-y-4 text-sm text-charcoal-700">
                    {visit.map((x) => (
                      <li key={x.k} className="flex gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 text-gold-400">
                          <MapPin size={16} />
                        </span>
                        <span>
                          <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-gold-700">{x.k}</span>
                          {x.v}
                        </span>
                      </li>
                    ))}
                    {phones.length > 0 && (
                      <li className="flex gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 text-gold-400">
                          <Phone size={16} />
                        </span>
                        <span className="flex flex-wrap items-center gap-x-4 font-semibold text-navy-900">
                          {phones.map((ph) => (
                            <a key={ph} href={phoneLinks(ph).tel} className="hover:text-brand-600">
                              {ph}
                            </a>
                          ))}
                        </span>
                      </li>
                    )}
                    {settings.contact?.email && (
                      <li className="flex gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy-900 text-gold-400">
                          <Mail size={16} />
                        </span>
                        <a href={`mailto:${settings.contact.email}`} className="self-center break-all font-semibold text-navy-900 hover:text-brand-600">
                          {settings.contact.email}
                        </a>
                      </li>
                    )}
                  </ul>
                  <Button href={GREEN_PARADISE_DIRECTIONS_URL} external className="mt-9">
                    <Navigation size={17} /> Get directions
                  </Button>
                </div>
              </div>
              <iframe
                src={settings.contact.mapEmbedUrl}
                title="Green Paradise location map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full border-0 lg:h-full lg:min-h-[520px]"
              />
            </div>
          </Container>
        </section>
      )}

      <CtaBand phones={phones} />
    </>
  );
}
