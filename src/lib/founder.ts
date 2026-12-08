/* ------------------------------------------------------------------
   FOUNDER - everything on the /founder page in one place.

   Sources: the founder's Instagram profile and posts (@karthikeyan_vishthaw,
   checked 8 December 2026) and the company facts in lib/company.ts.
   View counts and follower numbers change every day: they are written as
   "9,000+" style floors, so the page stays true without daily edits.

   To add a new Instagram video: copy its link (instagram.com/reel/CODE/),
   save its cover as public/img/founder/instagram/<name>.webp and add an
   entry to FOUNDER_REELS below. The newest goes first.
   ------------------------------------------------------------------ */

import { COMPLETED_PROJECTS, STATS } from './company';

export const FOUNDER_HANDLE = 'karthikeyan_vishthaw';
export const FOUNDER_INSTAGRAM = `https://www.instagram.com/${FOUNDER_HANDLE}/`;
/** Free guide linked from his Instagram bio (a shared Google Drive folder). */
export const FOUNDER_GUIDE_URL = 'https://drive.google.com/drive/folders/1c2gj5r2qEA6GVR0AfIWQacFG_WsDNP-7';

export const FOUNDER = {
  name: 'S K Karthikeyan',
  firstName: 'Karthikeyan',
  role: 'Founder & Managing Director',
  company: 'Vishthaw Promoters',
  tagline: 'Building a legacy, not just a business.',
  values: ['Growth', 'Values', 'Life'],
  /** Cut-out portrait (transparent background) for the dark hero. */
  portrait: { src: '/img/founder/portrait-cutout.webp', w: 808, h: 794 },
  /** The same photo with its studio background, for link previews. */
  photo: '/img/founder/portrait.webp',
  portraitAlt: 'S K Karthikeyan, Founder and Managing Director of Vishthaw Promoters',
  intro:
    'From “Cellphone Karthi” to the founder of more than twenty DTCP approved layouts, S K Karthikeyan has spent over seventeen years helping families around Chengalpattu own land that is safe, transparent and worth passing on.',
  quote: 'Land is not just an asset, it is a legacy. My responsibility is to make that legacy strong, secure and meaningful.',
  followers: '9,000+',
  /** His most watched video, used in the hero numbers. */
} as const;

export const FOUNDER_STATS = [
  { value: `${STATS[0].value}+`, label: 'Years in real estate', icon: 'years' },
  { value: '20+', label: 'Layouts delivered', icon: 'layouts' },
  { value: '2,000+', label: 'Families served', icon: 'families' },
] as const;

/** The founder's own words, from the message on the About page. */
export const FOUNDER_STORY = [
  'I started Vishthaw Promoters in 2008 with a clear belief: owning land should be safe, transparent and meaningful. Over more than seventeen years in residential layout development, I have seen how the right planning and honest guidance can change a family’s life.',
  'From choosing the land to securing approvals and building organised layouts, my focus has always been on doing things the right way. Every project we develop reflects that commitment to legal clarity, practical planning and long-term value.',
  'It has been a privilege to serve more than 2,000 families across Tamil Nadu and to complete over 20 residential developments. At Vishthaw we do not just develop land. We build trust, relationships and futures.',
];

const biggest = [...COMPLETED_PROJECTS].sort((a, b) => b.units - a.units)[0];

export const FOUNDER_JOURNEY = [
  {
    year: 'Before 2008',
    title: 'Cellphone Karthi',
    text: 'Long before property, people knew him as “Cellphone Karthi”. It is where his story starts, and he tells it himself in one of his most loved videos.',
  },
  {
    year: '2008',
    title: 'Vishthaw Promoters is born',
    text: 'He starts Vishthaw Promoters with KMK Nagar, a 2.5 acre layout of 22 plots, on a simple belief: owning land should be safe, transparent and meaningful.',
  },
  {
    year: '2010',
    title: 'Growing with families',
    text: 'Anna Nagar brings 192 plots across 12.5 acres, alongside Sivam Nagar and A P J Abdul Kalam Nagar.',
  },
  {
    year: String(biggest?.year ?? 2012),
    title: `${biggest?.name ?? 'Bharath City'}, the largest yet`,
    text: `${biggest?.acres ?? 38} acres and ${(biggest?.units ?? 988).toLocaleString('en-IN')} plots: the biggest layout in Vishthaw’s history.`,
  },
  {
    year: '2013 – 2019',
    title: 'Twenty layouts and counting',
    text: 'Balaji Nagar, Green Valley, Palm Acres, Royal Gardens, Serene Estates and more. Over 2,000 families now own land through Vishthaw.',
  },
  {
    year: '2025',
    title: 'Sri Ramakrishna Nagar opens',
    text: 'Vishthaw Green Paradise, a gated DTCP approved layout of 66 villa plots near Thimmavaram, Chengalpattu, celebrates its grand opening.',
  },
  {
    year: 'Today',
    title: 'Sharing what he has learnt',
    text: 'Through short videos on Instagram he explains land, approvals and Chennai’s growth in plain language, and one of them has been watched more than 1.9 million times.',
  },
];

export const FOUNDER_PRINCIPLES = [
  {
    title: 'Safe and transparent',
    text: 'Owning land should be safe, transparent and meaningful. Every buyer deserves to know exactly what they are buying.',
  },
  {
    title: 'Done the right way',
    text: 'From choosing the land to securing approvals, the focus is on legal clarity before anything else.',
  },
  {
    title: 'Planned for the long term',
    text: 'Practical, organised layouts that hold their value, so the land is worth handing to the next generation.',
  },
  {
    title: 'Trust and relationships',
    text: 'Vishthaw does not just develop land. It builds trust, relationships and futures, one family at a time.',
  },
];

export interface FounderReel {
  code: string;
  title: string;
  hook: string;
  views: string;
  topic: string;
  cover: string;
}

/** Instagram videos (newest first). `views` are floors at the time of writing. */
export const FOUNDER_REELS: FounderReel[] = [
  {
    code: 'DgpU2E6pz3P',
    title: 'Understanding land measurements',
    hook: 'With nothing more than a 30 cm scale, he explains how land measurements really work.',
    views: '1.9M',
    topic: 'Land basics',
    cover: '/img/founder/instagram/reel-land-measurement.webp',
  },
  {
    code: 'DgkJ6FVpEoF',
    title: 'Chennai is expanding',
    hook: 'The one area where Chennai’s next big expansion is going to happen.',
    views: '17K',
    topic: 'Market outlook',
    cover: '/img/founder/instagram/reel-chennai-expanding.webp',
  },
  {
    code: 'DghmszTJBD2',
    title: 'From Cellphone Karthi to real estate promoter',
    hook: '“I will tell you the secret”: his journey, in his own words.',
    views: '21K',
    topic: 'His story',
    cover: '/img/founder/instagram/reel-cellphone-to-promoter.webp',
  },
];

/** The video shown for "Watch Founder's Message" (his own story). */
export const FOUNDER_MESSAGE_REEL = FOUNDER_REELS.find((r) => r.code === 'DghmszTJBD2') ?? FOUNDER_REELS[0];

/** A written insight from his posts, shown as a pull quote. */
export const FOUNDER_INSIGHT = {
  code: 'DgH1qwiH3LJ',
  question: 'Should we wait to buy land?',
  answer:
    'Buying property isn’t about rushing into a decision. It’s about understanding the market, knowing what you’re investing in, and making the right move at the right time.',
  cover: '/img/founder/instagram/post-wait-to-buy-land.webp',
};

export interface FounderMoment {
  src: string;
  w: number;
  h: number;
  title: string;
  caption: string;
  /** Instagram post code, when the photo comes from his feed. */
  code?: string;
}

export const FOUNDER_MOMENTS: FounderMoment[] = [
  { src: '/img/founder/cni-award.webp', w: 1400, h: 886, title: 'CNI construction awards', caption: 'Receiving an award on stage at the CNI construction awards.' },
  { src: '/img/founder/siref-speech.webp', w: 1400, h: 933, title: 'Speaker at SIREF', caption: 'Speaking at the SIREF real estate summit.' },
  { src: '/img/founder/instagram/post-sri-ramakrishna-nagar-launch.webp', w: 640, h: 640, title: 'Sri Ramakrishna Nagar launch', caption: 'The grand opening of Vishthaw Green Paradise near Thimmavaram.', code: 'DfNGG4fH-bN' },
  { src: '/img/founder/award-ceremony.webp', w: 1400, h: 933, title: 'Industry recognition', caption: 'Receiving an industry recognition.' },
  { src: '/img/founder/instagram/post-actor-senthil-visit.webp', w: 480, h: 640, title: 'Actor Senthil at our site', caption: 'Welcoming the renowned Tamil actor to a Vishthaw layout.', code: 'DgE24t-n_hS' },
  { src: '/img/founder/instagram/post-taekwondo-nationals.webp', w: 640, h: 640, title: 'Supporting sport', caption: 'At the 40th National Senior Taekwondo Championships 2024 in Puducherry.', code: 'Df8-dvYn6v7' },
  { src: '/img/founder/stage-speech.webp', w: 1066, h: 1600, title: 'On stage', caption: 'Addressing a real estate conference.' },
  { src: '/img/founder/instagram/post-fmc-retreat.webp', w: 640, h: 480, title: 'FMC Retreat, Kolli Hills', caption: 'Learning and growing with fellow entrepreneurs.', code: 'DfXPz3Yn3Yr' },
  { src: '/img/founder/instagram/post-ibn23-meet.webp', w: 480, h: 640, title: 'IBN 23 Business Meet', caption: 'Connecting with business leaders, January 2025.', code: 'DfKj31-H0yd' },
  { src: '/img/founder/instagram/post-cni-ultimate.webp', w: 481, h: 640, title: 'CNI Ultimate Chapter', caption: 'A proud member of the CNI business community.', code: 'DfPfkwFH1lm' },
];

export const instagramPostUrl = (code: string) => `https://www.instagram.com/p/${code}/`;
export const instagramEmbedUrl = (code: string) => `https://www.instagram.com/p/${code}/embed/`;
