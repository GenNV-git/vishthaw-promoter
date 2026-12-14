import { AutoSwiper } from '@/components/ui/AutoSwiper';
import { GP_BANNERS, GP_BANNERS_MOBILE } from '@/lib/banners';

/**
 * HOME BANNER - project banners right under the header, the way large
 * developers open their sites. Each photo stays about 5.8 s (5.2 s still,
 * then the next swipes in); hover to hold, drag or swipe on phones. No
 * progress bars: they read as loading bars.
 *
 * Phones get the 4:3 phone versions of the banners, edge to edge across
 * the screen with nothing cropped. (sizes="92vw" lets 3x phone screens take
 * the 1080 px copy instead of the 1600 px one: same look, far less to
 * download.) Tablets and computers get the wide banners, almost full width
 * (up to 1712 px) with rounded corners, from the 2400 px HD artwork.
 */
export function HomeBanner({ projectHref }: { projectHref: string }) {
  const banners = GP_BANNERS.map((b) => ({ ...b, href: projectHref }));
  const mobile = GP_BANNERS_MOBILE.map((b) => ({ ...b, href: projectHref }));
  return (
    <section aria-label="Green Paradise highlights" className="bg-white pt-[72px] lg:pt-[78px]">
      <div className="sm:hidden">
        <AutoSwiper slides={mobile} stayMs={5200} swipeMs={600} sizes="92vw" priority label="Green Paradise banners" variant="banner" bars={false} />
      </div>
      <div className="mx-auto hidden max-w-[1760px] sm:block lg:px-4 lg:pb-6 lg:pt-4 xl:px-6">
        <AutoSwiper
          slides={banners}
          stayMs={5100}
          swipeMs={700}
          bars={false}
          sizes="(min-width: 1760px) 1712px, (min-width: 1024px) calc(100vw - 40px), 100vw"
          frameClassName="lg:rounded-[22px] lg:shadow-[0_30px_70px_-40px_rgba(13,40,68,0.55)]"
          label="Green Paradise banners"
          variant="banner"
        />
      </div>
    </section>
  );
}
