import { Container } from '@/components/ui/Container';
import { SectionIntro } from '@/components/sections/SectionIntro';
import { IconTile } from '@/components/ui/IconTile';
import { AmenityIcon } from '@/components/home/AmenityIcon';
import type { Amenity } from '@/lib/firebase/types';

/** AMENITIES - every amenity as a white card with a blue icon tile; lifts on hover. */
export function AmenitiesGrid({
  amenities,
  eyebrow = 'Amenities',
  title = 'Everything a family needs, in place',
  text = 'Walk into Green Paradise and the essentials are already there, so you can start building as soon as your plans are ready.',
  max,
}: {
  amenities: Pick<Amenity, 'id' | 'title' | 'description' | 'icon'>[];
  eyebrow?: string;
  title?: string;
  text?: string;
  max?: number;
}) {
  const list = max ? amenities.slice(0, max) : amenities;
  return (
    <section className="relative overflow-hidden bg-sand-100 py-20 md:py-28">
      <div aria-hidden className="bg-chevrons absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,transparent,#000_30%,#000_70%,transparent)]" />
      <Container className="relative">
        <SectionIntro center eyebrow={eyebrow} title={title} text={text} />
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-4 lg:grid-cols-4">
          {list.map((a, i) => (
            <li
              key={a.id}
              data-reveal="up"
              style={{ ['--d' as string]: `${(i % 4) * 70}ms` }}
              className="group relative overflow-hidden rounded-2xl border border-white bg-white p-4 sm:rounded-[22px] sm:p-6 shadow-[0_18px_40px_-30px_rgba(13,40,68,0.6)] transition-all duration-500 ease-premium hover:-translate-y-1.5 hover:border-brand-600/25 hover:shadow-[0_30px_50px_-30px_rgba(13,40,68,0.55)]"
            >
              <span aria-hidden className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gold-500/10 transition-transform duration-500 group-hover:scale-150" />
              <IconTile className="h-10 w-10 sm:h-12 sm:w-12">
                <AmenityIcon name={a.icon} size={20} strokeWidth={1.8} />
              </IconTile>
              <h3 className="relative mt-4 font-display text-[15px] font-semibold leading-snug text-navy-900 sm:mt-5 sm:text-lg">{a.title}</h3>
              {a.description && <p className="relative mt-1.5 text-[12.5px] leading-relaxed text-charcoal-700 sm:text-sm">{a.description}</p>}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
