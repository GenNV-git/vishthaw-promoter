'use client';

import { useRef, useState } from 'react';
import Image from '@/components/ui/Img';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { InfraIcon, infraKind } from '@/components/graphics/animated/InfraIcons';
import { MaskedText, FadeIn } from '@/components/motion/MaskedText';
import { MOTION_GLOBAL } from '@/components/motion/motion-tokens';
import { AMENITY_PHOTOS } from './amenity-photos';
import type { Amenity } from '@/lib/firebase/types';

export type AmenityItem = Pick<Amenity, 'id' | 'title' | 'description' | 'icon' | 'image'> & { fallback?: React.ReactNode };
type Item = AmenityItem;

/**
 * AMENITIES-GRID - the amenity cards from Admin -> Amenities, each with a
 * matching photograph fading in from the right, an animated navy-and-gold
 * icon, and a gold light that runs around the border on hover.
 */
export function AmenityShowcase({ amenities }: { amenities: Item[] }) {
  return (
    <section id="AMENITIES-GRID" className="relative bg-ivory-100 pb-20 pt-10 md:pb-28 md:pt-14">
      <div className="mx-auto max-w-[1240px] px-6 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <MaskedText text="What every plot comes with" accentFrom={3} className="h-section text-navy-900" />
          <FadeIn className="t-lead mt-4 text-charcoal-700" delay={0.3}>
            Each of these is in place across the layout before a plot is offered.
          </FadeIn>
        </div>

        <motion.ul
          className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          variants={{ show: { transition: { staggerChildren: 0.11 } } }}
        >
          {amenities.map((a, i) => (
            <AmenityCard key={a.id} item={a} index={i} />
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

export function AmenityCard({ item, index }: { item: Item; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const shown = useInView(ref, { once: true, amount: 0.5 });
  const [active, setActive] = useState(false);
  const reduce = useReducedMotion();
  const kind = infraKind(item.icon, item.id, item.title);
  // a photo uploaded in Admin wins; otherwise the stock photo for this kind of amenity
  const photo = item.image ? { src: item.image, alt: item.title } : kind ? AMENITY_PHOTOS[kind] : null;
  const key = `AMENITY-${String(index + 1).padStart(2, '0')}`;

  return (
    <motion.li
      ref={ref}
      id={key}
      data-key={key}
      variants={{
        hidden: { opacity: 0, y: reduce ? 0 : 28, scale: reduce ? 1 : 0.97 },
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.75, ease: MOTION_GLOBAL.ease } },
      }}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
    >
      <article className="gold-ring group relative isolate flex min-h-[184px] overflow-hidden rounded-2xl border border-white bg-white/70 shadow-[0_18px_40px_-28px_rgba(13,40,68,0.45)] backdrop-blur-sm transition-[transform,box-shadow] duration-500 ease-premium hover:-translate-y-1.5 hover:shadow-[0_34px_60px_-30px_rgba(13,40,68,0.55)] sm:min-h-[200px]">
        {/* Photograph, fading in from the right */}
        <div className="absolute inset-y-0 right-0 -z-10 w-[52%] overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_45%)]">
          {photo ? (
            <>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 768px) 55vw, 240px"
                className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-[1.06]"
              />
              {/* warm wash so every photo sits in the same palette */}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-l from-transparent via-[#f6ead0]/10 to-[#f8fafd]/60 mix-blend-multiply" />
            </>
          ) : (
            <div aria-hidden className="h-full w-full bg-[radial-gradient(circle_at_70%_40%,rgba(249,197,31,0.22),transparent_60%)]" />
          )}
        </div>
        {/* Soft ivory veil behind the copy for readability */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-white via-white/85 to-transparent" />

        <div className="flex w-[64%] flex-col p-5 sm:w-[60%] sm:p-6">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 shadow-[0_10px_20px_-12px_rgba(13,40,68,0.9)] transition-shadow duration-500 group-hover:shadow-[0_0_0_4px_rgba(249,197,31,0.15),0_0_26px_rgba(249,197,31,0.55)]">
            <span className="scale-90">
              <InfraIcon kind={kind} fallback={item.fallback} shown={shown} active={active} />
            </span>
          </span>
          <h3 className="mt-4 font-display text-[21px] leading-snug text-navy-900 sm:text-[22px]">{item.title}</h3>
          {item.description && (
            <p className="mt-1.5 text-[14px] leading-relaxed text-charcoal-700">{item.description}</p>
          )}
        </div>
      </article>
    </motion.li>
  );
}
