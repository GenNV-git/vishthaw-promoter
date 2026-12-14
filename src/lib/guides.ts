/** Buyer guides (articles). Newest first. */
export interface Guide {
  slug: string;
  href: string;
  title: string;
  /** One or two lines for cards. */
  excerpt: string;
  topic: string;
  readMins: number;
  /** ISO date. */
  updated: string;
}

export const GUIDES: Guide[] = [
  {
    slug: 'vastu-west-facing-homes',
    href: '/guides/vastu-west-facing-homes',
    title: 'Vastu for west-facing homes and plots',
    excerpt:
      'Where the main door goes on a west-facing plot, how to place every room, the benefits, and the checks to make before you buy.',
    topic: 'Vastu',
    readMins: 9,
    updated: '2026-12-14',
  },
];

export const guideDate = (iso: string) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
