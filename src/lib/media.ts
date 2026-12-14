/*
 * Every photo with its real pixel size, so pages can show it at its own
 * shape (width/height) instead of cropping it into a fixed box.
 */
export interface Media {
  src: string;
  w: number;
  h: number;
  alt: string;
}

const m = (src: string, w: number, h: number, alt: string): Media => ({ src, w, h, alt });

export const MEDIA = {
  entrance: m('/img/green-paradise-entrance.webp', 1208, 828, 'The Vishthaw Green Paradise entrance arch at Sri Ramakrishna Nagar, Chengalpattu'),
  /** Still of the site's own 3D layout (the plot picker), every plot numbered as in the master layout. */
  layout3d: m('/img/green-paradise-3d.jpg', 900, 554, 'Green Paradise master layout in 3D, with every plot numbered'),
  render: m('/img/green-paradise-render.webp', 1752, 945, "Green Paradise layout, artist's impression from the brochure"),
  /** Home page hero: aerial view of a Vishthaw layout at sunset (artist's impression). */
  homeHero: m('/img/home-hero.webp', 1672, 941, "Aerial view of a Vishthaw Promoters villa plot layout at sunset, artist's impression"),
  map: m('/img/green-paradise-map.webp', 645, 543, 'Location map of Green Paradise with GST Road, Chengalpattu railway station and Mahindra World City'),
  masterLayout: m('/img/green-paradise-master-layout.webp', 1241, 1754, 'Green Paradise master layout with plot numbers, roads and the park'),
  brochureCover: m('/brochures/green-paradise-cover.webp', 900, 1273, 'Cover of the Green Paradise brochure'),
  founder: m('/img/founder-karthikeyan.webp', 900, 1004, 'Karthikeyan K, Founder and Managing Director of Vishthaw Promoters'),
  founderSmall: m('/img/leaders/karthikeyan.webp', 302, 350, 'Karthikeyan K, Founder and Managing Director'),
  award: m('/img/leaders/award.webp', 720, 660, 'The Vishthaw leadership team receiving an industry award'),
  site: [
    m('/img/green-paradise/site-1.webp', 516, 550, 'A family home already built on a Vishthaw plot'),
    m('/img/green-paradise/site-2.webp', 358, 263, 'New homes in a Vishthaw layout'),
    m('/img/green-paradise/site-3.webp', 358, 263, 'Freshly laid black-top road at Green Paradise'),
    m('/img/green-paradise/site-4.webp', 740, 263, 'Black-top road inside Green Paradise'),
    m('/img/green-paradise/site-5.webp', 302, 235, 'Plot marker stones beside the road'),
    m('/img/green-paradise/site-6.webp', 456, 500, 'Roads and plot boundaries at Green Paradise'),
    m('/img/green-paradise/site-7.webp', 456, 500, 'Homes along a Vishthaw layout road'),
  ],
  /** Brochure pages, rendered sharp from the PDF (Dec 2025 brochure). */
  locationMap: m('/img/green-paradise/location-map.webp', 1771, 1830, 'Illustrated location map of Green Paradise with GST Road, Chengalpattu town, railway stations and Mahindra World City (not to scale)'),
  masterLayoutHd: m('/img/green-paradise/master-layout-hd.webp', 1774, 2354, 'Green Paradise master layout: plot numbers, plot sizes in sq ft, 23, 30 and 40 ft roads and the park'),
  projectLogo: m('/img/green-paradise/logo.svg', 728, 160, 'Vishthaw Green Paradise'),
  mapsQr: m('/img/green-paradise/maps-qr.png', 396, 396, 'QR code that opens Green Paradise in Google Maps'),
  /** Office portrait cropped to 4:5 around his head and shoulders (no empty wall above). */
  founderPortrait: m('/img/founder/portrait-fit.webp', 784, 980, 'Karthikeyan K, Founder and Managing Director of Vishthaw Promoters'),
  /** Square face crop of the same portrait, for small round photos. */
  founderFace: m('/img/founder/face.webp', 480, 480, 'Karthikeyan K, Founder and Managing Director of Vishthaw Promoters'),
  /** In the order the founder asked for: SIREF first, then the Taekwondo honour, then the CNI awards. */
  moments: [
    m('/img/founder/siref-speech.webp', 1400, 933, 'Karthikeyan K speaking at the SIREF real estate summit'),
    m('/img/founder/stage-speech.webp', 1066, 1600, 'Karthikeyan K on stage at the SIREF real estate summit'),
    m('/img/founder/taekwondo-award.webp', 1280, 720, 'Karthikeyan K honoured with a shawl and memento at the 40th National Senior Taekwondo Championships 2024'),
    m('/img/founder/cni-award.webp', 1400, 886, 'Karthikeyan K receiving an award at the CNI construction awards'),
    m('/img/founder/cni-stage-award.webp', 1280, 960, 'Karthikeyan K receiving an award on stage at a CNI event'),
    m('/img/founder/award-ceremony.webp', 1400, 933, 'Karthikeyan K receiving an industry recognition'),
    m('/img/founder/site-visit-guest.webp', 1280, 591, 'Karthikeyan K welcoming guests at a Vishthaw site'),
  ],
  handover: [1, 2, 3, 4, 5, 6].map((n) =>
    m(`/img/handover/${n}.webp`, 1120, 500, 'Vishthaw buyers receiving their plot registration documents')
  ),
  /** Registration day outside the Integrated Registration Office complex, Chengalpattu (Dec 2026 photos, cropped 16:9). */
  registration: [7, 8, 9].map((n) =>
    m(`/img/handover/${n}.webp`, 1600, 900, 'Vishthaw buyers with their plot documents outside the Chengalpattu registration office')
  ),
} as const;

/** Looks up a photo's size by its path (for images coming from data). */
export function mediaFor(src?: string): Media | undefined {
  if (!src) return undefined;
  const all: Media[] = [MEDIA.entrance, MEDIA.layout3d, MEDIA.render, MEDIA.homeHero, MEDIA.map, MEDIA.masterLayout, MEDIA.masterLayoutHd, MEDIA.locationMap, MEDIA.brochureCover, MEDIA.founder, MEDIA.founderPortrait, MEDIA.founderFace, MEDIA.award, ...MEDIA.site, ...MEDIA.moments, ...MEDIA.handover, ...MEDIA.registration];
  return all.find((m) => m.src === src);
}
