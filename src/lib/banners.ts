import type { SwipeSlide } from '@/components/ui/AutoSwiper';

/**
 * Green Paradise banners for the top of the home page and the project page
 * (from src/Homescreen_assets, Dec 2026). All three are saved at exactly
 * 2400 x 1057 (HD: the two smaller originals were upscaled with an AI model)
 * so they line up and never crop. Each one opens the project page.
 */
export const GP_BANNERS: SwipeSlide[] = [
  {
    src: '/img/banners/gp-premium-plots.webp',
    w: 2400,
    h: 1057,
    alt: 'Vishthaw Green Paradise premium residential plots, Chengalpattu: our price ₹25 lakh onwards against a ₹42 lakh market price, save up to ₹17 lakh',
    href: '/projects/green-paradise',
  },
  {
    src: '/img/banners/gp-upcoming-development.webp',
    w: 2400,
    h: 1057,
    alt: 'Three major upcoming developments near Vishthaw Green Paradise: BRTS Kilambakkam to Mahindra World City, a 2000-acre global city at Maduranthakam, and the metro extension from Kilambakkam to Chengalpattu',
    href: '/projects/green-paradise',
  },
  {
    src: '/img/banners/gp-amenities.webp',
    w: 2400,
    h: 1057,
    alt: 'Vishthaw Green Paradise amenities: lifetime customer support, CCTV, black-top roads, ground water, street lights, clear documentation, EB connection, children’s park and a gated community',
    href: '/projects/green-paradise',
  },
];

/** Banners for a project page, or null when the project has none. */
export function bannersForProject(p: { id: string; name?: string }, layoutProjectId?: string | null): SwipeSlide[] | null {
  const isGP = layoutProjectId === 'green-paradise' || p.id === 'green-paradise' || /green\s*paradise/i.test(p.name ?? '');
  // On the project's own page a tap shouldn't reload the same page.
  return isGP ? GP_BANNERS.map(({ href: _href, ...b }) => b) : null;
}
