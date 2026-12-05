import type { Timestamp } from 'firebase/firestore';

/** Firestore collection names — referenced everywhere, typo-proof. */
export const COLLECTIONS = {
  projects: 'projects',
  brochures: 'brochures',
  amenities: 'amenities',
  leads: 'leads',
  brochureSessions: 'brochureSessions',
  pageViews: 'pageViews',
  enquiries: 'enquiries',
  siteSettings: 'siteSettings',
  /** Anonymous "How far is it from me?" checks (town + distance, no names or GPS). */
  distanceChecks: 'distanceChecks',
  /** One document per website visit: IP, approximate location, pages (deleted after 30 days). */
  visits: 'visits',
} as const;

/** The single settings document id. */
export const SITE_SETTINGS_DOC_ID = 'global';

export type ProjectStatus = 'ongoing' | 'completed' | 'upcoming';
export type EnquiryStatus = 'new' | 'contacted' | 'closed';
export type EnquirySource = 'contact' | 'enquire';

export interface Project {
  id: string;
  name: string;
  location?: string;
  category?: string;
  description?: string;
  coverImage?: string;
  galleryImages?: string[];
  status: ProjectStatus;
  /** Amenity document ids attached to this project. */
  amenities?: string[];
  featured?: boolean;
  order?: number;
  /**
   * Plot availability for projects with an interactive layout, keyed by
   * plot number ("1", "2", ...). Missing plots count as available.
   * Edited in Admin -> Plot availability.
   */
  plotStatus?: Record<string, 'available' | 'reserved' | 'sold'>;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Brochure {
  id: string;
  projectId?: string;
  projectName?: string;
  title: string;
  description?: string;
  /** Cloud Storage download URL for the PDF. */
  pdfUrl: string;
  /** Cloud Storage path, kept so admin can delete/replace the file. */
  pdfPath?: string;
  coverImage?: string;
  /** true when coverImage is page 1 of the PDF (made in Admin); shown as a standing brochure. */
  coverFromPdf?: boolean;
  category?: string;
  /** Human-readable, e.g. "8.4 MB" — shown on the card. */
  fileSize?: string;
  published: boolean;
  order?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Amenity {
  id: string;
  title: string;
  description?: string;
  /** lucide-react icon name, e.g. "Droplets". Resolved at render time. */
  icon?: string;
  /** Optional photo for the amenity card (Admin -> Amenities); otherwise a matching stock photo. */
  image?: string;
  order?: number;
}

/**
 * One document per unique visitor, keyed by normalized mobile number.
 * NOTE: never readable by the public — see firestore.rules.
 */
export interface Lead {
  id: string;
  mobileNumber: string;
  name?: string;
  email?: string;
  totalBrochureViews?: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  lastActiveAt?: Timestamp;
}

export interface BrochureSession {
  id: string;
  leadId: string;
  brochureId: string;
  projectId?: string;
  sessionId: string;
  startedAt?: Timestamp;
  endedAt?: Timestamp;
  durationSeconds?: number;
  lastPage?: number;
  pagesViewed?: number[];
  downloaded?: boolean;
  createdAt?: Timestamp;
}

export interface PageView {
  id: string;
  sessionId: string;
  leadId: string;
  brochureId: string;
  pageNumber: number;
  durationSeconds?: number;
  startedAt?: Timestamp;
  createdAt?: Timestamp;
}

export interface Enquiry {
  id: string;
  name: string;
  mobileNumber: string;
  email?: string;
  projectId?: string;
  message?: string;
  source: EnquirySource;
  status: EnquiryStatus;
  /** Set when the visitor used "How far is it from me?" before enquiring. */
  distanceCheck?: DistanceCheck;
  /** The visit the enquiry came from: IP, approximate location, device, source. */
  visitor?: VisitorSnapshot;
  createdAt?: Timestamp;
}

/** What a visitor's distance check tells the sales team (never exact GPS). */
export interface DistanceCheck {
  /** e.g. "Kamalapuram, Tamil Nadu" */
  place: string;
  town: string;
  country?: string | null;
  /** road km (or straight-line km when mode is 'straight') */
  km: number;
  minutes?: number | null;
  mode: 'road' | 'estimate' | 'straight';
  /** 'gps' = shared their location, 'typed' = typed a town */
  method: 'gps' | 'typed';
  /** which layout it was measured to */
  layoutId?: string;
  checkedAt: string;
}

/** One anonymous row in Admin -> Dashboard "Where visitors check from". */
export interface DistanceCheckLog {
  id: string;
  layoutId: string;
  projectId?: string | null;
  place: string;
  town: string;
  region?: string | null;
  country?: string | null;
  km: number;
  minutes?: number | null;
  mode: 'road' | 'estimate' | 'straight';
  method: 'gps' | 'typed';
  band: string;
  createdAt?: Timestamp;
}

export interface SiteSettings {
  heroHeadline?: string;
  heroSubheadline?: string;
  heroImage?: string;
  aboutTitle?: string;
  aboutText?: string;
  aboutImage?: string;
  logo?: string;
  contact?: {
    address?: string;
    phones?: string[];
    email?: string;
    mapEmbedUrl?: string;
    hours?: string;
  };
  social?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    youtube?: string;
  };
  updatedAt?: Timestamp;
}

/** Where a visit came from. */
export interface VisitSource {
  /** "Google", "Instagram", "Facebook", "WhatsApp", "Direct", "Brochure QR", a website, ... */
  label: string;
  medium?: string | null;
  campaign?: string | null;
  referrer?: string | null;
}

/** What the website records about one visit (Admin -> Visitors). */
export interface VisitLog {
  id: string;
  /** anonymous visitor id from the vs_vid cookie (same person, repeat visits) */
  vid: string;
  visitNumber: number;
  ip: string | null;
  /** approximate, from the IP address (Vercel) */
  city: string | null;
  region: string | null;
  country: string | null;
  postalCode: string | null;
  device: string;
  os: string | null;
  browser: string | null;
  source: VisitSource;
  landing: string;
  pages: { path: string; at: number }[];
  pageCount: number;
  startedAt?: Timestamp;
  lastSeenAt?: Timestamp;
  expireAt?: Timestamp;
}

/** Copy of the visit stored with an enquiry, so the lead keeps it after visits expire. */
export interface VisitorSnapshot {
  vid: string;
  visitNumber: number;
  ip: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  postalCode: string | null;
  device: string;
  os: string | null;
  browser: string | null;
  source: string;
  pages: string[];
}
