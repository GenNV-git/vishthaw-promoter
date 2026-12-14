import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { EnquiryPopup } from '@/components/home/EnquiryPopup';
import { MobileActionBar } from '@/components/home/MobileActionBar';
import { PickerNudge } from '@/components/plots/PickerNudge';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { SiteIntro } from '@/components/layout/SiteIntro';
import { RevealObserver } from '@/components/motion/RevealObserver';
import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { GoogleTags } from '@/components/seo/GoogleTags';
import { MetaPixel } from '@/components/seo/MetaPixel';
import { Clarity } from '@/components/seo/Clarity';
import { MetaPixelPageViews } from '@/components/seo/MetaPixelPageViews';
import { AnalyticsEvents } from '@/components/seo/AnalyticsEvents';
import { VisitTracker } from '@/components/seo/VisitTracker';
import { JsonLd } from '@/components/seo/JsonLd';
import { organizationLd } from '@/lib/seo/structured-data';
import { loadProjects, loadSettings } from '@/lib/site-data';
import { isPlot, layoutForProject, statusOf } from '@/lib/layouts';

// Navbar + Footer only for public pages; the admin dashboard has its own shell.
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, projects] = await Promise.all([loadSettings(), loadProjects()]);
  const options = projects.map((p) => ({ id: p.id, name: p.name }));
  const phone = settings.contact?.phones?.[0];

  // Projects with a 3D layout: linked from the 40-second nudge and from the
  // call-back pop-up's thank-you screen (the one for the page being read).
  const pickers = projects.flatMap((p) => {
    const l = layoutForProject(p);
    if (!l) return [];
    return [
      {
        projectId: p.id,
        href: `/projects/${p.id}/plots`,
        name: p.name,
        total: l.plots.filter(isPlot).length,
        open: l.plots.filter((pl) => isPlot(pl) && statusOf(p.plotStatus, pl.no, l) === 'available').length,
        shot: l.shot,
      },
    ];
  });

  return (
    <>
      <SiteIntro />
      <ScrollToTop />
      <GoogleTags />
      <MetaPixel />
      <Clarity />
      <MetaPixelPageViews />
      <AnalyticsEvents />
      <VisitTracker />
      <JsonLd data={organizationLd(settings)} />
      <ScrollProgress />
      <RevealObserver />
      <Navbar logoUrl={settings.logo} phone={phone} email={settings.contact?.email} social={settings.social} projects={options} />
      <main className="min-h-screen">{children}</main>
      <Footer settings={settings} projects={options} />
      <div aria-hidden className="h-16 bg-navy-950 lg:hidden" />
      <MobileActionBar phone={phone} />
      <EnquiryPopup projects={options} phone={phone} pickers={pickers} />
      {pickers.length > 0 && <PickerNudge pickers={pickers} />}
    </>
  );
}
