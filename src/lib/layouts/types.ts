/** A point on the layout plan in metres: x grows east, y grows south. */
export type Pt = [number, number];

export type PlotStatus = 'available' | 'reserved' | 'sold';

export type Facing = 'North' | 'South' | 'East' | 'West';

export interface LayoutPlot {
  /** Plot number as printed on the approved layout (an id; see `label`). */
  no: number;
  /** Printed name when it is not a plain number, e.g. "47N". */
  label?: string;
  /** Corner points, clockwise, in metres. */
  poly: Pt[];
  /** Printed dimensions (metres): frontage along the road x depth. */
  size: string;
  /** Roads the plot opens onto. Two entries = corner plot. */
  facing: Facing[];
  /** Area in square metres, worked out from the printed dimensions. */
  areaSqm: number;
  /** A shop site sold like a plot (picked and booked the same way, but not counted as a plot). */
  kind?: 'shop';
}

export interface LayoutArea {
  key: string;
  label: string;
  poly: Pt[];
}

/** Where a road's name is painted in the 3D view: centre point, direction of the text, size in metres. */
export interface RoadTag {
  at: Pt;
  dir: 'ns' | 'ew';
  w: number;
  h: number;
}

export type Road = LayoutArea & { widthM: number; centreline?: Pt[]; tag?: RoadTag };

/** The site's name pre-shaped into an outline (see vasantham-nagar-tamil.ts). */
export interface NameOutline {
  advance: number;
  ascent: number;
  descent: number;
  d: string;
}

export type VehicleKind = 'car' | 'bike' | 'auto';
/** A route point: plan x, plan y and whether it is on a public road or a road inside the layout. */
export type RoutePt = [number, number, 'public' | 'site'];

export interface Vehicle {
  route: string;
  kind: VehicleKind;
  color: string;
  /** where on the route it starts, 0-1 */
  phase: number;
  /** seconds it stays out of sight before driving the route again */
  rest: number;
  rider?: string;
}

/** A camera position and the point it looks at, in scene metres (relative to the middle of the site). */
export interface CameraShot {
  pos: [number, number, number];
  target: [number, number, number];
}

export interface SiteLayout {
  /** Matches the project in Firestore (by id, or by name as a fallback). */
  projectId: string;
  projectName: string;
  /** Text shown with the layout so visitors know where the data comes from. */
  source: string;
  siteAreaSqm: number;
  boundary: Pt[];
  roads: Road[];
  /** Small sites handed over to the local body / TANGEDCO. */
  reserved: LayoutArea[];
  plots: LayoutPlot[];
  /** Other spellings of the project name used to find the layout (e.g. "Gangai Nagar"). */
  aliases?: string[];
  /** The existing public road and canal along the frontage (drawn for context). */
  frontRoad?: { label: string; widthM: number; westTo: string; eastTo: string; edge: [Pt, Pt] };
  /** Existing roads and neighbouring areas around the site, drawn for context. */
  surroundings?: { roads: Road[]; areas: (LayoutArea & { tag?: RoadTag })[] };
  /**
   * The entrance: the two kerb points of the road where it leaves the site,
   * ordered so the outside of the site is on the left going from the first to the second.
   */
  gate: [Pt, Pt];
  /**
   * 'arch' = the real blue arch at Vasantham Nagar; 'pillars' = a simple pair of
   * AVR gate pillars with a name board (drawn for illustration).
   */
  entrance: {
    kind: 'arch' | 'pillars';
    /** Pre-shaped Tamil name (pillars board / AVR-style arch). */
    tamil?: NameOutline;
    english: string;
    /** Arch sign text, top and bottom line (used when there is no Tamil outline). */
    lines?: [string, string];
  };
  /** Roads (by key) with street lights and CCTV in the 3D view. Only where they exist on site. */
  lights?: string[];
  /** Boundary edges (edge i runs from boundary[i] to boundary[i + 1]) lined with trees. Default: all. */
  treeEdges?: number[];
  /** Cars and bikes for the 3D view. Without this, traffic follows the frontage road (Vasantham Nagar). */
  traffic?: { routes: Record<string, { pts: RoutePt[]; dwellAt?: Pt }>; fleet: Vehicle[] };
  /** Camera positions for this layout's size and shape. */
  camera: {
    orbit: CameraShot;
    orbitCompact: CameraShot;
    /** Height of the straight-down view. */
    top: number;
    topCompact: number;
    /** Homepage showcase: distance and tilt on wide screens. */
    showcase: { radius: number; phi: number };
  };
  /**
   * The 2D plot chart: plots in a left and a right column (top to bottom), with
   * the entrance road above and the end road below. Without it the chart is
   * drawn as a scaled plan.
   */
  chart?: { left: number[][]; right: number[][]; top: string; middle: string; bottom: string };
  /** Plot statuses to show until the team saves availability in Admin (e.g. plots already sold). */
  startingStatus?: Record<number, PlotStatus>;
  /** Facts shown under the 3D picker, e.g. road widths. */
  facts: { k: string; v: string }[];
  /** Notes shown under the facts. */
  notes?: string[];
  /** Overview shown on the project page while the project has no description. */
  overview?: string[];
  /** Photo for page headers when the project has no cover image. */
  heroImage: string;
  /** Still of the 3D view (public/img), for the 40-second nudge card. */
  shot: string;
}

/** The plot's printed name: "47N", or the number. */
export const plotLabel = (p: Pick<LayoutPlot, 'no' | 'label'>) => p.label ?? String(p.no);

/** "Plot 12", "Plot 47N" or "Shop". */
export const unitName = (p: Pick<LayoutPlot, 'no' | 'label' | 'kind'>) => (p.kind === 'shop' ? 'Shop' : `Plot ${plotLabel(p)}`);

/** Plots only (a shop site is picked like a plot but not counted as one). */
export const isPlot = (p: Pick<LayoutPlot, 'kind'>) => p.kind !== 'shop';

export const SQFT_PER_SQM = 10.7639;
export const sqft = (sqm: number) => Math.round(sqm * SQFT_PER_SQM);
export const cents = (sqm: number) => (sqm * SQFT_PER_SQM) / 435.6;

/** Average of a polygon's corners. */
export function vertexCentre(poly: Pt[]): Pt {
  return [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
}

/** Shrinks a convex polygon by d metres on every side. */
export function insetPoly(poly: Pt[], d: number): Pt[] {
  const n = poly.length;
  let a = 0;
  for (let i = 0; i < n; i++) a += poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1];
  const s = a > 0 ? 1 : -1;
  const lines = poly.map((p, i) => {
    const q = poly[(i + 1) % n];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    return { p: [p[0] + (-dy / len) * s * d, p[1] + (dx / len) * s * d] as Pt, d: [dx, dy] as Pt };
  });
  return lines.map((l, i) => {
    const m = lines[(i + n - 1) % n];
    const den = m.d[0] * l.d[1] - m.d[1] * l.d[0];
    if (Math.abs(den) < 1e-9) return l.p;
    const t = ((l.p[0] - m.p[0]) * l.d[1] - (l.p[1] - m.p[1]) * l.d[0]) / den;
    return [m.p[0] + m.d[0] * t, m.p[1] + m.d[1] * t] as Pt;
  });
}

export function polyArea(p: Pt[]): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i];
    const [x2, y2] = p[(i + 1) % p.length];
    s += x1 * y2 - x2 * y1;
  }
  return Math.abs(s) / 2;
}
