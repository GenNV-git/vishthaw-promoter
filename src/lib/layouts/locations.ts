import { layoutForProject } from './index';
import { GREEN_PARADISE_MAPS_URL } from '../company';

/* ------------------------------------------------------------------
   PROJECT-LOCATIONS - where a layout is and what is nearby.

   Road distances are measured from the site with OpenStreetMap routing
   (OSRM); drive times at a 35 km/h average, rounded up. `approx: true` = measured to a town
   centre or nearby landmark because the building itself could not be
   pinned (shown with "≈"). Only places confirmed to exist are listed.
   Never copy distances from old posters without checking them.
   ------------------------------------------------------------------ */

export type NearbyKind =
  | 'rail'
  | 'bus'
  | 'school'
  | 'college'
  | 'hospital'
  | 'town'
  | 'bank'
  | 'fuel'
  | 'landmark'
  | 'industry'
  | 'airport';

export interface NearbyPlace {
  name: string;
  /** Road distance from the site, km (left out when only the drive time is known) */
  km?: number;
  /** Drive time in minutes (35 km/h average) */
  min: number;
  /** Measured to a town centre or landmark, not the building itself */
  approx?: boolean;
  /** Overrides the "N min" text, e.g. for long highway trips */
  time?: string;
}

export interface NearbyGroup {
  kind: NearbyKind;
  title: string;
  places: NearbyPlace[];
}

export interface ProjectLocation {
  projectId: string;
  /** Short place line shown under "Location map" */
  place: string;
  /** Locality and PIN for search engines (schema.org address) */
  locality?: string;
  postalCode?: string;
  lat: number;
  lng: number;
  /** Google plus code of the pin, e.g. "PXF8+M2 Athur" */
  plusCode?: string;
  mapsUrl: string;
  streetViewUrl?: string;
  /** Board image (aerial illustration, not to scale) */
  mapImage: string;
  mapImageSize: { w: number; h: number };
  /** Pictures on the board's left, switched by tabs (location map, master layout). */
  views?: { key: string; label: string; image: string; size: { w: number; h: number }; alt: string }[];
  /** "Easy connections" chips under the list (no time given). */
  connections?: string[];
  /** Project logo for the title band */
  logo?: { src: string; w: number; h: number };
  /** QR code image that opens mapsUrl */
  qrImage: string;
  /** Places shown as quick "minutes away" tiles under the map (names from `groups`) */
  highlights: string[];
  /** Footnote under the list: how and when the distances were measured */
  footnote: string;
  groups: NearbyGroup[];
}

/*
 * Add a project's measured location here, keyed by its layout id, to show
 * the location board and "How far is it from me?" on its page. Measure
 * real road distances from the site's coordinates before adding any.
 */
const GREEN_PARADISE: ProjectLocation = {
  projectId: 'green-paradise',
  place: 'Sri Ramakrishna Nagar, Thimmavaram, Chengalpattu, near GST Road',
  locality: 'Thimmavaram, Chengalpattu',
  postalCode: '603101',
  // Google Maps business listing "Vishthaw Green Paradise" (plus code PXF8+M2,
  // Athur / Thimmavaram), checked December 2026. This is the pin Google uses
  // for directions; it sits on the village road at the site.
  lat: 12.7241656,
  lng: 79.9650194,
  plusCode: 'PXF8+M2 Athur',
  mapsUrl: GREEN_PARADISE_MAPS_URL,
  mapImage: '/img/green-paradise/location-map.webp',
  mapImageSize: { w: 1771, h: 1830 },
  views: [
    {
      key: 'layout',
      label: 'Master layout',
      image: '/img/green-paradise/master-layout-hd.webp',
      size: { w: 1774, h: 2354 },
      alt: 'Green Paradise master layout with plot numbers, plot sizes in sq ft, 23, 30 and 40 ft roads and the park',
    },
    {
      key: 'location',
      label: 'Location map',
      image: '/img/green-paradise/location-map.webp',
      size: { w: 1771, h: 1830 },
      alt: 'Illustrated location map of Green Paradise: GST Road, the Chennai–Trichy highway, Chengalpattu town, railway stations, Paranur toll gate and Mahindra World City (not to scale)',
    },
  ],
  logo: { src: '/img/green-paradise/green-paradise-logo.png', w: 1245, h: 512 },
  qrImage: '/img/green-paradise/maps-qr.png',
  highlights: ['Brindhavan Public School', 'JSP Hospital, Chengalpattu', 'Mahindra World City'],
  footnote:
    'Drive times are from the Green Paradise brochure (December 2025) and depend on traffic. The map is an illustration, not to scale.',
  connections: ['GST Road', 'Chengalpattu Junction', 'Reddipalayam Railway Station', 'Paranur Toll Gate', 'Kilambakkam New Bus Stand', 'D-Mart'],
  groups: [
    {
      kind: 'hospital',
      title: 'Hospitals',
      places: [
        { name: 'JSP Hospital, Chengalpattu', min: 8 },
        { name: 'Renuga Hospital, Chengalpattu', min: 15 },
        { name: 'Government Hospital, Chengalpattu', min: 15 },
        { name: 'SRM Global Hospital, Kattankulathur', min: 20 },
      ],
    },
    {
      kind: 'school',
      title: 'Schools',
      places: [
        { name: 'Brindhavan Public School', min: 7 },
        { name: 'RLT International School, Athur', min: 8 },
        { name: 'St. Paul Matriculation Hr. Sec. School', min: 8 },
        { name: 'Mahindra World School', min: 15 },
      ],
    },
    {
      kind: 'college',
      title: 'Colleges',
      places: [
        { name: 'Chennai’s Amirtha Catering & Nursing College', min: 7 },
        { name: 'Chengalpattu Medical College', min: 18 },
        { name: 'Government Law College', min: 18 },
        { name: 'SRM University, Kattankulathur', min: 22 },
        { name: 'Dhanalakshmi College of Engineering', min: 50 },
      ],
    },
    {
      kind: 'industry',
      title: 'Industrial areas',
      places: [
        { name: 'Mahindra World City', min: 20 },
        { name: 'Maraimalai Nagar Industrial Area', min: 22 },
        { name: 'Oragadam Industrial Area', min: 30 },
      ],
    },
  ],
};

const BY_LAYOUT: Record<string, ProjectLocation> = { 'green-paradise': GREEN_PARADISE };

/** A layout's location by its layout id (used by the distance service). */
export function locationByLayoutId(id: string): ProjectLocation | null {
  return Object.prototype.hasOwnProperty.call(BY_LAYOUT, id) ? BY_LAYOUT[id] : null;
}

/** Location board for a project, matched the same way as its 3D layout. */
export function locationForProject(p: { id: string; name: string } | null | undefined): ProjectLocation | null {
  if (!p) return null;
  const layout = layoutForProject(p);
  if (layout && BY_LAYOUT[layout.projectId]) return BY_LAYOUT[layout.projectId];
  if (Object.prototype.hasOwnProperty.call(BY_LAYOUT, p.id)) return BY_LAYOUT[p.id];
  return /green\s*paradise/i.test(p.name) ? BY_LAYOUT['green-paradise'] : null;
}
