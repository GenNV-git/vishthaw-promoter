/* ------------------------------------------------------------------
   COMPANY - facts about Vishthaw Promoters that stay the same from page
   to page: the numbers, the people and the track record.

   Every figure here came from the previous Vishthaw website. Where that
   site gave two different numbers for the same thing, the figure is left
   out until it is confirmed (see TRACK_RECORD below).
   ------------------------------------------------------------------ */

export const FOUNDED_YEAR = 2008;

/** Headline numbers (used on Home, About and the hero). */
/*
 * The old website said 2,000+ families and 200+ acres; the Dec 2025
 * brochure says 2,500+ customers and 120+ acres. The lower figure of each
 * is used until the right numbers are confirmed.
 */
export const STATS = [
  { value: 17, suffix: '+', label: 'Years in layout development' },
  { value: 20, suffix: '+', label: 'Residential layouts delivered' },
  { value: 2000, suffix: '+', label: 'Families served' },
  { value: 120, suffix: '+', label: 'Acres developed' },
] as const;

export const BRANCH_OFFICE = '17/11 Vallal MGR Salai, GST Road, Maraimalai Nagar, Chennai 603204';
export const CORPORATE_OFFICE = 'Second Floor, Flat #6, W368, East Main Road, Anna Nagar West Extn, Chennai 600101';

export const INSTAGRAM_URL = 'https://www.instagram.com/vishthaw_promoter/';
export const YOUTUBE_URL = 'https://youtube.com/@vishthawbuildersandpromoter';

export interface Leader {
  id: string;
  name: string;
  role: string;
  photo: string;
  bio: string[];
  quote: string;
  expertise: string[];
}

export const FOUNDER_MESSAGE = [
  'I started Vishthaw Promoter in 2008 with a clear belief: owning land should be safe, transparent and meaningful. Over more than 17 years in residential layout development, I have seen how the right planning and honest guidance can change a family’s life.',
  'From choosing the land to securing approvals and building organised layouts, my focus has always been on doing things the right way. Every project we develop reflects that commitment to legal clarity, practical planning and long-term value.',
  'It has been a privilege to serve more than 2,000 families across Tamil Nadu and to complete over 20 residential developments. At Vishthaw we do not just develop land. We build trust, relationships and futures.',
];

export const LEADERS: Leader[] = [
  {
    id: 'karthikeyan',
    name: 'Karthikeyan K',
    role: 'Founder & Managing Director',
    photo: '/img/leaders/karthikeyan.webp',
    bio: [
      'For more than 17 years, Karthikeyan K has helped families across Tamil Nadu turn land into secure, lasting value.',
      'He founded Vishthaw Promoter in 2008 on a simple belief: real estate should be transparent, trustworthy and within reach of every homebuyer. Since then he has grown Vishthaw from a small layout developer into a brand known for integrity and complete plot-to-home expertise.',
    ],
    quote: 'Land is not just an asset, it is a legacy. My responsibility is to make that legacy strong, secure and meaningful.',
    expertise: ['Residential layout development', 'Land acquisition and documentation', 'Large-scale plot planning', 'Customer relationships'],
  },
];

/**
 * Completed projects, taken from the "Completed Projects" page of the
 * previous Vishthaw website (name, year, area, units and sold-out status as
 * listed there). Exact repeats on that page were listed once.
 */
export interface CompletedProject {
  name: string;
  year: number;
  acres: number;
  units: number;
  type: 'Villas' | 'Plots';
  soldOut: boolean;
}

export const COMPLETED_PROJECTS: CompletedProject[] = [
  { name: 'KMK Nagar', year: 2008, acres: 2.5, units: 22, type: 'Villas', soldOut: true },
  { name: 'Puthu Nagar', year: 2009, acres: 6.7, units: 117, type: 'Villas', soldOut: true },
  { name: 'Anna Nagar', year: 2010, acres: 12.5, units: 192, type: 'Villas', soldOut: true },
  { name: 'Sivam Nagar', year: 2010, acres: 1.5, units: 24, type: 'Villas', soldOut: true },
  { name: 'A P J Abdul Kalam Nagar', year: 2010, acres: 1.5, units: 24, type: 'Villas', soldOut: true },
  { name: 'Maruthi Nagar', year: 2011, acres: 2.5, units: 22, type: 'Villas', soldOut: false },
  { name: 'Sri Nagar', year: 2011, acres: 2.5, units: 22, type: 'Villas', soldOut: false },
  { name: 'Bharath City', year: 2012, acres: 38, units: 988, type: 'Villas', soldOut: true },
  { name: 'Balaji Nagar', year: 2013, acres: 5.75, units: 131, type: 'Plots', soldOut: true },
  { name: 'Guru Murthy Nagar', year: 2013, acres: 4.75, units: 75, type: 'Plots', soldOut: true },
  { name: 'Green Valley', year: 2014, acres: 3.2, units: 45, type: 'Plots', soldOut: true },
  { name: 'Sai Garden', year: 2015, acres: 1.5, units: 24, type: 'Plots', soldOut: true },
  { name: 'Sunrise Plots', year: 2015, acres: 4.5, units: 68, type: 'Plots', soldOut: false },
  { name: 'Golden Meadows', year: 2016, acres: 6, units: 92, type: 'Plots', soldOut: false },
  { name: 'Vista Gardens', year: 2016, acres: 2.8, units: 38, type: 'Plots', soldOut: true },
  { name: 'Palm Acres', year: 2017, acres: 5.2, units: 84, type: 'Plots', soldOut: true },
  { name: 'Royal Gardens', year: 2017, acres: 3.6, units: 52, type: 'Plots', soldOut: false },
  { name: 'Green Acres', year: 2018, acres: 4.1, units: 61, type: 'Plots', soldOut: true },
  { name: 'Hillside Plots', year: 2018, acres: 7.5, units: 125, type: 'Plots', soldOut: false },
  { name: 'Serene Estates', year: 2019, acres: 3.9, units: 58, type: 'Plots', soldOut: false },
];

export const COMPLETED_TOTALS = {
  count: COMPLETED_PROJECTS.length,
  acres: Math.round(COMPLETED_PROJECTS.reduce((a, p) => a + p.acres, 0)),
  units: COMPLETED_PROJECTS.reduce((a, p) => a + p.units, 0),
};

/** Real photos from plot registration days (Green Paradise buyers). */
export const HANDOVER_PHOTOS = [1, 2, 3, 4, 5, 6].map((n) => ({
  src: `/img/handover/${n}.webp`,
  alt: 'Vishthaw buyers receiving their plot registration documents',
}));

/**
 * Drive times from Green Paradise, as printed in the official Green
 * Paradise brochure (Location Advantages page, Dec 2025).
 */
export const GREEN_PARADISE_NEARBY = [
  {
    group: 'Hospitals',
    icon: 'hospital',
    items: [
      { name: 'JSP Hospital, Chengalpattu', min: 8 },
      { name: 'Renuga Hospital, Chengalpattu', min: 15 },
      { name: 'Government Hospital, Chengalpattu', min: 15 },
      { name: 'SRM Global Hospital, Kattankulathur', min: 20 },
    ],
  },
  {
    group: 'Schools',
    icon: 'school',
    items: [
      { name: 'Brindhavan Public School', min: 7 },
      { name: 'RLT International School, Athur', min: 8 },
      { name: 'St. Paul Matriculation Hr. Sec. School', min: 8 },
      { name: 'Mahindra World School', min: 15 },
    ],
  },
  {
    group: 'Colleges',
    icon: 'college',
    items: [
      { name: 'Chengalpattu Medical College', min: 18 },
      { name: 'Government Law College', min: 18 },
      { name: 'SRM University, Kattankulathur', min: 22 },
      { name: 'Dhanalakshmi College of Engineering', min: 50 },
    ],
  },
  {
    group: 'Work hubs',
    icon: 'work',
    items: [
      { name: 'Mahindra World City', min: 20 },
      { name: 'Maraimalai Nagar Industrial Area', min: 22 },
      { name: 'Oragadam Industrial Area', min: 30 },
    ],
  },
] as const;

/** "Easy connections from our site" in the brochure. */
export const GREEN_PARADISE_CONNECTIONS = [
  'GST Road',
  'Chengalpattu Junction',
  'Reddipalayam Railway Station',
  'Paranur Toll Gate',
  'Kilambakkam New Bus Stand',
  'D-Mart',
];

/** Plot-size range printed on the brochure cover. */
export const GREEN_PARADISE_PLOT_RANGE = '875 – 2,400 sq ft';

/** Site coordinates: the Google Maps listing "Vishthaw Green Paradise" (plus code PXF8+M2). */
export const GREEN_PARADISE_LATLNG = { lat: 12.7241656, lng: 79.9650194 } as const;

/** Opens the Vishthaw Green Paradise listing in Google Maps (the exact pin). */
export const GREEN_PARADISE_MAPS_URL = 'https://maps.google.com/?cid=14810690382627717323';

/** Turn-by-turn driving directions to the site from wherever the visitor is. */
export const GREEN_PARADISE_DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=12.7241656%2C79.9650194&travelmode=driving';

/** Extra sections for a project page, keyed by project id. */
export interface ProjectExtras {
  nearby: typeof GREEN_PARADISE_NEARBY;
  connections: string[];
  mapImage: string;
  mapsUrl: string;
  layoutImage?: string;
  plotRange: string;
}

export const PROJECT_EXTRAS: Record<string, ProjectExtras> = {
  'green-paradise': {
    nearby: GREEN_PARADISE_NEARBY,
    connections: GREEN_PARADISE_CONNECTIONS,
    mapImage: '/img/green-paradise-map.webp',
    mapsUrl: GREEN_PARADISE_MAPS_URL,
    layoutImage: '/img/green-paradise/master-layout-hd.webp',
    plotRange: GREEN_PARADISE_PLOT_RANGE,
  },
};
