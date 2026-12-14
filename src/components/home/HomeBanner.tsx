import { AutoSwiper } from '@/components/ui/AutoSwiper';
import { GP_BANNERS } from '@/lib/banners';

/**
 * HOME BANNER - full-width project banners right under the header, the way
 * large developers open their sites. Each banner stays 3 s, then the next
 * swipes in; hover to hold one, drag or swipe on phones. The artwork is shown
 * whole at its own shape, so no text on it is ever cut off. Phones get it
 * edge to edge; computers get it a touch narrower with rounded corners so
 * the HD artwork is never stretched.
 */
export function HomeBanner({ projectHref }: { projectHref: string }) {
  const slides = GP_BANNERS.map((b) => ({ ...b, href: projectHref }));
  return (
    <section aria-label="Green Paradise highlights" className="bg-white pt-[72px] lg:pt-[78px]">
      <div className="mx-auto max-w-[1560px] lg:px-8 lg:pb-8 lg:pt-6">
        <AutoSwiper
          slides={slides}
          stayMs={3000}
          swipeMs={700}
          sizes="(min-width: 1560px) 1496px, (min-width: 1024px) calc(100vw - 64px), 100vw"
          frameClassName="lg:rounded-[22px] lg:shadow-[0_30px_70px_-40px_rgba(13,40,68,0.55)]"
          priority
          label="Green Paradise banners"
          variant="banner"
        />
      </div>
    </section>
  );
}
