import { AutoSwiper } from '@/components/ui/AutoSwiper';
import { GP_BANNERS, GP_BANNER_PANELS } from '@/lib/banners';

/**
 * HOME BANNER - project banners right under the header, the way large
 * developers open their sites. Each slide stays 3 s, then the next swipes
 * in; hover to hold, drag or swipe on phones.
 *
 * Phones get the banners panel by panel (each banner is a three-panel
 * carousel design), filling the screen width at full height so the text is
 * big and nothing is cut. Tablets and computers get the whole banners,
 * almost full width (up to 1712 px) with rounded corners, from the 2400 px
 * HD artwork.
 */
export function HomeBanner({ projectHref }: { projectHref: string }) {
  const banners = GP_BANNERS.map((b) => ({ ...b, href: projectHref }));
  const panels = GP_BANNER_PANELS.map((b) => ({ ...b, href: projectHref }));
  return (
    <section aria-label="Green Paradise highlights" className="bg-white pt-[72px] lg:pt-[78px]">
      <div className="sm:hidden">
        <AutoSwiper slides={panels} stayMs={3000} swipeMs={600} sizes="100vw" priority label="Green Paradise banners" variant="banner" />
      </div>
      <div className="mx-auto hidden max-w-[1760px] sm:block lg:px-4 lg:pb-6 lg:pt-4 xl:px-6">
        <AutoSwiper
          slides={banners}
          stayMs={3000}
          swipeMs={700}
          sizes="(min-width: 1760px) 1712px, (min-width: 1024px) calc(100vw - 40px), 100vw"
          frameClassName="lg:rounded-[22px] lg:shadow-[0_30px_70px_-40px_rgba(13,40,68,0.55)]"
          label="Green Paradise banners"
          variant="banner"
        />
      </div>
    </section>
  );
}
