import Image from '@/components/ui/Img';
import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { IconTile } from '@/components/ui/IconTile';
import { AmenityIcon } from '@/components/home/AmenityIcon';
import { LeafSprig } from '@/components/brand/Leaf';
import { CardCarousel } from '@/components/ui/CardCarousel';
import type { Amenity } from '@/lib/firebase/types';

/**
 * A representative photo for each amenity, keyed by its icon (ids can differ
 * in Firestore). All are bought-in images, cut from the project's amenities
 * and launch banners (480 x 640), not photos of the site itself.
 */
const PHOTOS: Record<string, string> = {
  Route: '/img/amenities/road.webp',
  DoorClosed: '/img/amenities/layout.webp',
  FileCheck: '/img/amenities/docs.webp',
  Zap: '/img/amenities/power.webp',
  Lamp: '/img/amenities/street.webp',
  ShieldCheck: '/img/amenities/security.webp',
  Cctv: '/img/amenities/cctv.webp',
  Trees: '/img/amenities/park.webp',
  Droplets: '/img/amenities/water.webp',
  Wrench: '/img/amenities/support.webp',
  MapPinned: '/img/amenities/highway.webp',
};

/**
 * AMENITIES - each amenity as a tall photo card: the photo fills the card,
 * a logo-blue icon sits on top and the title and line of text rest on a
 * soft navy fade at the bottom. Hover lifts the card and eases the photo in.
 * On phones the cards sit in a row you swipe through. With `autoplay` the
 * cards run as a carousel instead: each card holds for a second, then the
 * row slides on by one card (hover to hold, drag or swipe by hand).
 */
export function AmenitiesGrid({
  amenities,
  eyebrow = 'Amenities',
  title = 'Everything a family needs, in place',
  text = 'Walk into Green Paradise and the essentials are already there, so you can start building as soon as your plans are ready.',
  max,
  autoplay = false,
  leaf = false,
}: {
  amenities: Pick<Amenity, 'id' | 'title' | 'description' | 'icon'>[];
  eyebrow?: string;
  title?: string;
  text?: string;
  max?: number;
  /** Run the cards as a moving carousel, one card a second. */
  autoplay?: boolean;
  /** Green leaf accents: Green Paradise pages only. */
  leaf?: boolean;
}) {
  const list = max ? amenities.slice(0, max) : amenities;
  const card = (a: (typeof list)[number]) => {
    const photo = a.icon ? PHOTOS[a.icon] : undefined;
    return photo ? (
      <div className="group relative aspect-[3/4] overflow-hidden rounded-[22px] bg-navy-900 shadow-[0_24px_50px_-30px_rgba(13,40,68,0.75)] ring-1 ring-navy-900/10 transition-all duration-500 ease-premium hover:-translate-y-1.5 hover:shadow-[0_36px_60px_-30px_rgba(16,108,182,0.6)]">
        <Image
          src={photo}
          alt={`${a.title} (representative image)`}
          fill
          sizes="(min-width: 1024px) 290px, (min-width: 640px) 33vw, 74vw"
          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/35 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-navy-950/35 to-transparent" />
        <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white shadow-[0_10px_24px_-8px_rgba(16,108,182,0.9)] ring-1 ring-white/30">
          <AmenityIcon name={a.icon} size={20} strokeWidth={1.9} />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <span
            aria-hidden
            className="mb-3 block h-0.5 w-8 rounded-full bg-gradient-to-r from-gold-400 to-[#62c25a] transition-all duration-500 group-hover:w-14"
          />
          <h3 className="font-display text-lg font-semibold leading-snug text-white sm:text-xl">{a.title}</h3>
          {a.description && <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-white/80">{a.description}</p>}
        </div>
      </div>
    ) : (
      <div className="group relative h-full overflow-hidden rounded-[22px] border border-white bg-white p-5 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.6)] transition-all duration-500 ease-premium hover:-translate-y-1.5 sm:p-6">
        <IconTile className="h-12 w-12">
          <AmenityIcon name={a.icon} size={20} strokeWidth={1.8} />
        </IconTile>
        <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-navy-900">{a.title}</h3>
        {a.description && <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">{a.description}</p>}
      </div>
    );
  };
  return (
    <section className="relative overflow-hidden bg-sand-100 py-20 md:py-28">
      <div aria-hidden className="absolute -right-32 top-10 h-80 w-80 rounded-full bg-brand-500/[0.10] blur-3xl" />
      <div aria-hidden className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-emerald-500/[0.10] blur-3xl" />
      {leaf && (
        <>
          <LeafSprig id="am-l" className="absolute -left-4 top-16 hidden w-24 opacity-30 md:block lg:w-32" />
          <LeafSprig id="am-r" flip className="absolute -right-2 bottom-10 hidden w-20 opacity-25 md:block lg:w-28" />
        </>
      )}
      <Container className="relative">
        <SectionIntro center eyebrow={eyebrow} title={title} text={text} leaf={leaf} />
        {autoplay ? (
          <div className="mt-10 sm:mt-14">
            <CardCarousel label={title} itemClassName="w-[74%] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]">
              {list.map((a) => (
                <div key={a.id} className="h-full">
                  {card(a)}
                </div>
              ))}
            </CardCarousel>
          </div>
        ) : (
          <>
            <ul className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-4 sm:mx-0 sm:mt-14 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {list.map((a, i) => (
                <li key={a.id} data-reveal="up" style={{ ['--d' as string]: `${(i % 4) * 70}ms` }} className="w-[74%] shrink-0 snap-center sm:w-auto">
                  {card(a)}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-center text-xs text-charcoal-500 sm:hidden">Swipe to see more →</p>
          </>
        )}
        <p className="mt-3 text-center text-[11px] text-charcoal-500 sm:mt-6">Images are representative.</p>
      </Container>
    </section>
  );
}
