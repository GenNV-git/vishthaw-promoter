import type { InfraKind } from '@/components/graphics/animated/InfraIcons';

/**
 * Photos for the Amenities page cards, matched to each amenity by the same
 * icon/title detection the homepage uses (see infraKind).
 *
 * The road photo is from Green Paradise; the others are free photos from Unsplash (Unsplash License - free for
 * commercial use, no attribution required). They are loaded from
 * images.unsplash.com and optimised by Next.js.
 *
 * To use your own site photos instead: put the file in /public/img/amenities/
 * and change `src` to e.g. '/img/amenities/roads.jpg'.
 */
export const AMENITY_PHOTOS: Record<InfraKind, { src: string; alt: string }> = {
  road: {
    src: '/img/green-paradise/site-4.webp',
    alt: 'A newly laid black-top road at Vishthaw Green Paradise',
  },
  water: {
    src: 'https://images.unsplash.com/photo-1556010334-298f19160723?auto=format&fit=crop&w=1200&q=80',
    alt: 'Water running from an outdoor tap',
  },
  power: {
    src: 'https://images.unsplash.com/photo-1649631764672-bf7a2b8731bc?auto=format&fit=crop&w=1200&q=80',
    alt: 'Electricity pole and power lines at dusk',
  },
  light: {
    src: 'https://images.unsplash.com/photo-1635677011229-ebd12e209f3b?auto=format&fit=crop&w=1200&q=80',
    alt: 'Street light glowing against a sunset sky',
  },
  shield: {
    src: 'https://images.unsplash.com/photo-1773767797729-f3ae24353399?auto=format&fit=crop&w=1200&q=80',
    alt: 'Security camera mounted on a wall',
  },
  document: {
    src: 'https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&w=1200&q=80',
    alt: 'Signing property documents with a pen',
  },
};
