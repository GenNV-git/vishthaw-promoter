import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import type { ProjectVideos } from '@/lib/videos';
import { VideoShowcase } from './VideoShowcase';
import { VideoCtas } from './VideoCtas';

/**
 * EXPLORE BEFORE YOU VISIT - the Green Paradise film and reels on the home
 * page, between the 3D plot picker and the amenities. White surface, the
 * site's own heading style, and the site's existing site-visit action.
 */
export function ProjectVideoSection({ videos, projectHref, visitHref = '/enquire' }: { videos: ProjectVideos; projectHref: string; visitHref?: string }) {
  return (
    <section aria-label="Explore before you visit: Green Paradise videos" className="bg-white py-16 md:py-24">
      <Container>
        <SectionIntro eyebrow="Virtual site tour" title="Explore before you visit" text="Get a closer look at Vishthaw Green Paradise." />
        <div className="mt-10 md:mt-12">
          <VideoShowcase videos={videos} layout="split" placement="home" />
        </div>
        <div className="mt-8 md:mt-10">
          <VideoCtas visitHref={visitHref} projectHref={projectHref} placement="home_videos" />
        </div>
      </Container>
    </section>
  );
}
