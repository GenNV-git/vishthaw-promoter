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

/**
 * Phone versions of the same three banners (src/Homescreen_assets/
 * mobile_responsive, Dec 2026): a 4:3 layout made for narrow screens, so the
 * whole banner fills the phone's width with the prices and words big enough
 * to read. Saved at 1600 x 1200 (sharp on 3x phone screens).
 */
export const GP_BANNERS_MOBILE: SwipeSlide[] = GP_BANNERS.map((b) => ({
  ...b,
  src: b.src.replace('/img/banners/', '/img/banners/mobile/'),
  w: 1600,
  h: 1200,
}));

/** Banners for computers and for phones on a project page, or null. */
export function bannersForProject(p: { id: string; name?: string }, layoutProjectId?: string | null): { banners: SwipeSlide[]; mobile: SwipeSlide[] } | null {
  const isGP = layoutProjectId === 'green-paradise' || p.id === 'green-paradise' || /green\s*paradise/i.test(p.name ?? '');
  if (!isGP) return null;
  // On the project's own page a tap shouldn't reload the same page.
  const strip = ({ href: _href, ...b }: SwipeSlide) => b;
  return { banners: GP_BANNERS.map(strip), mobile: GP_BANNERS_MOBILE.map(strip) };
}
