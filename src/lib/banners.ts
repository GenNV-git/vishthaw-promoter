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
 * The same three banners cut into their nine panels (each banner is a
 * three-panel carousel design, 800 x 1057 per panel) for phones, where a
 * whole banner would be too small to read. Every word and price sits inside
 * one panel, so nothing is cut.
 */
const PANEL_ALTS: Record<string, string[]> = {
  'gp-premium-plots': [
    'Vishthaw Green Paradise premium plots: market price ₹42 lakh onwards',
    'Vishthaw Green Paradise, Chengalpattu: our price ₹25 lakh onwards',
    'Save up to ₹17 lakh; plot sizes 1650 to 3450 sq ft',
  ],
  'gp-upcoming-development': [
    'Major upcoming development: BRTS from Kilambakkam to Mahindra World City',
    'Upcoming: a 2000-acre global city at Maduranthakam, Chengalpattu',
    'Upcoming: metro expansion from Kilambakkam to Chengalpattu',
  ],
  'gp-amenities': [
    'Green Paradise amenities: lifetime customer support, 24x7 CCTV, 40 ft and 30 ft black-top roads',
    'Green Paradise amenities: ground water, smart street lighting, clear documentation',
    'Green Paradise amenities: EB connection, children’s park, gated community',
  ],
};
export const GP_BANNER_PANELS: SwipeSlide[] = Object.entries(PANEL_ALTS).flatMap(([name, alts]) =>
  alts.map((alt, k) => ({ src: `/img/banners/panels/${name}-${k + 1}.webp`, w: 800, h: 1057, alt, href: '/projects/green-paradise' }))
);

/** Banners (computers) and banner panels (phones) for a project page, or null. */
export function bannersForProject(p: { id: string; name?: string }, layoutProjectId?: string | null): { banners: SwipeSlide[]; panels: SwipeSlide[] } | null {
  const isGP = layoutProjectId === 'green-paradise' || p.id === 'green-paradise' || /green\s*paradise/i.test(p.name ?? '');
  if (!isGP) return null;
  // On the project's own page a tap shouldn't reload the same page.
  const strip = ({ href: _href, ...b }: SwipeSlide) => b;
  return { banners: GP_BANNERS.map(strip), panels: GP_BANNER_PANELS.map(strip) };
}
