import 'server-only';
import { FACEBOOK_URL } from '@/lib/site-config';
import { getProjects, getProject, getAmenities, getSiteSettings } from './firebase/content';
import { isFirebaseConfigured } from './firebase/client';
import type { Amenity, Brochure, Project, ProjectStatus, SiteSettings } from './firebase/types';
import { whatsappUrl } from '@/lib/whatsapp';

/* ============================================================
   STARTING CONTENT

   Shown wherever Firestore has nothing yet (and always, until Firebase
   is set up). The moment you add a project, amenity or setting in the
   admin dashboard, the real data replaces this automatically - no code
   change needed.
   ============================================================ */

export const DEMO_SETTINGS: SiteSettings = {
  heroHeadline: 'Building Trust. Creating Future.',
  heroSubheadline:
    'DTCP approved villa plots near GST Road, Chengalpattu, from a developer that has delivered 33+ projects and served 2,500+ families since 2008.',
  aboutTitle: 'About Vishthaw Promoters',
  aboutText: [
    'Vishthaw Promoters is a Chennai-based real estate developer creating legally compliant, well-planned residential layouts that stand the test of time. We turn raw land into organised communities with proper roads, clear documents and strong future value.',
    'From land acquisition to layout approval and development, our approach is rooted in transparency, quality and trust. Every project is planned with purpose: for living, for growth and for generations to come.',
  ].join('\n\n'),
  contact: {
    // Both numbers are printed on the Green Paradise arch and brochure.
    // The first number is the one every Call button dials (same as WhatsApp).
    phones: ['+91 93616 34916', '+91 74484 46400'],
    email: 'vishthawbuildersandpromoter@gmail.com',
    // Office hours are left out on purpose: add the real ones in
    // Admin -> Site Settings and they appear on Home, Contact and Enquire.
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7000!2d79.9650194!3d12.7241656!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52fb56103aaaab%3A0xcd8a246ebed1c0cb!2sVishthaw%20Green%20Paradise!5e0!3m2!1sen!2sin!4v1767086985035!5m2!1sen!2sin',
  },
  social: {
    instagram: 'https://www.instagram.com/vishthaw_promoter/',
    youtube: 'https://youtube.com/@vishthawbuildersandpromoter',
  },
};

export const DEMO_PROJECTS: Project[] = [
  {
    id: 'green-paradise',
    name: 'Vishthaw Green Paradise',
    location: 'Sri Ramakrishna Nagar, Thimmavaram, Chengalpattu',
    category: 'Villa plots',
    status: 'ongoing',
    // The real entrance-arch photo; the gallery follows with the 3D layout and site photos.
    coverImage: '/img/green-paradise-entrance.webp',
    galleryImages: [
      '/img/green-paradise-entrance.webp',
      '/img/green-paradise-3d.jpg',
      '/img/green-paradise/site-1.webp',
      '/img/green-paradise/site-2.webp',
      '/img/green-paradise/site-3.webp',
      '/img/green-paradise/site-4.webp',
      '/img/green-paradise/site-5.webp',
      '/img/green-paradise/site-6.webp',
      '/img/green-paradise/site-7.webp',
    ],
    description:
      'Sri Ramakrishna Nagar is a DTCP approved residential layout in Thimmavaram, a fast-growing corridor of Chengalpattu just off GST Road. Villa plots range from 875 to 2,400 sq ft, every one opening onto a 23 to 40 ft black-top road, inside a gated community with street lights, electricity lines, CCTV and a park.\n\nThe location keeps daily life simple: JSP Hospital is 8 minutes away and three schools are within 8 minutes, Chengalpattu Medical College is 18 minutes and Mahindra World City 20 minutes, with GST Road, Chengalpattu junction and the Kilambakkam bus terminus within easy reach. Families can start building straight away, and investors value Chengalpattu’s steady growth along GST Road.',
    amenities: ['blacktop-roads', 'electricity', 'street-lights', 'gated', 'security', 'cctv', 'park', 'ground-water', 'maintenance', 'gst-road', 'dtcp'],
    featured: true,
    order: 0,
  },
];

export const DEMO_AMENITIES: Amenity[] = [
  { id: 'blacktop-roads', title: 'Black-top roads', icon: 'Route', order: 0, description: 'Every plot opens onto a 23 to 40 ft black-top road, so building materials arrive easily from day one.' },
  { id: 'electricity', title: 'Electricity lines', icon: 'Zap', order: 1, description: 'Power lines run along the roads, so your connection is quick to arrange when you build.' },
  { id: 'gated', title: 'Gated community', icon: 'DoorClosed', order: 2, description: 'A single, gated entrance keeps the layout calm and secure for the families who live there.' },
  { id: 'street-lights', title: 'Street lights', icon: 'Lamp', order: 3, description: 'Lit roads from the arch to the last plot, for safe evening walks.' },
  { id: 'security', title: '24 × 7 security', icon: 'ShieldCheck', order: 4, description: 'Round-the-clock security watches the layout while you plan and build.' },
  { id: 'cctv', title: 'CCTV surveillance', icon: 'Cctv', order: 5, description: 'Cameras cover the entrance and main roads with real-time monitoring.' },
  { id: 'dtcp', title: 'DTCP approved', icon: 'FileCheck', order: 6, description: 'Approved layout with clear titles, so registration and building permission are straightforward.' },
  { id: 'park', title: 'Park', icon: 'Trees', order: 7, description: 'Green open space inside the layout for children to play and elders to unwind.' },
  { id: 'ground-water', title: 'Ground water', icon: 'Droplets', order: 8, description: 'Good ground water at the site, ready for your borewell when you build.' },
  { id: 'maintenance', title: 'Free maintenance', icon: 'Wrench', order: 9, description: 'We look after the roads, lights and common areas free of charge after you buy, with lifetime customer support.' },
  { id: 'gst-road', title: 'Near GST Road', icon: 'MapPinned', order: 10, description: 'Minutes from the Chennai–Trichy highway, Chengalpattu junction and Mahindra World City.' },
];

/** Shown until a brochure is published in Admin -> Brochures. */
export const DEMO_BROCHURES: Brochure[] = [
  {
    id: 'green-paradise-brochure',
    projectId: 'green-paradise',
    projectName: 'Vishthaw Green Paradise',
    title: 'Green Paradise brochure',
    description: 'Master layout, plot areas, amenities, location advantages and the route map.',
    pdfUrl: '/brochures/green-paradise-brochure.pdf',
    coverImage: '/brochures/green-paradise-cover.webp',
    coverFromPdf: true,
    category: 'Villa plots',
    fileSize: '1.9 MB',
    published: true,
    order: 0,
  },
];

/* ---------- helpers ---------- */

/** The Anna Nagar corporate office is no longer shown anywhere on the site. */
const RETIRED_ADDRESS = /Anna Nagar West|\b600101\b|W368/i;

function cleanSettings(s: SiteSettings | null): SiteSettings {
  // Real values win field by field; sample values only fill blanks.
  const real = s ?? {};
  if (real.contact?.address && RETIRED_ADDRESS.test(real.contact.address)) {
    real.contact = { ...real.contact, address: undefined };
  }
  return {
    ...DEMO_SETTINGS,
    ...Object.fromEntries(Object.entries(real).filter(([, v]) => v !== '' && v != null)),
    contact: {
      ...DEMO_SETTINGS.contact,
      ...Object.fromEntries(
        Object.entries(real.contact ?? {}).filter(
          ([, v]) => v !== '' && v != null && !(Array.isArray(v) && v.length === 0)
        )
      ),
    },
    // The official Facebook page shows until a different one is saved in Admin.
    social: {
      facebook: FACEBOOK_URL,
      ...DEMO_SETTINGS.social,
      ...Object.fromEntries(Object.entries(real.social ?? {}).filter(([, v]) => typeof v === 'string' && v.trim() !== '')),
    },
    updatedAt: undefined,
  };
}

/** Removes Firestore Timestamps so objects can cross into Client Components. */
function plain<T extends { createdAt?: unknown; updatedAt?: unknown }>(x: T): Omit<T, 'createdAt' | 'updatedAt'> {
  const { createdAt: _c, updatedAt: _u, ...rest } = x;
  return rest;
}

export type PlainProject = Omit<Project, 'createdAt' | 'updatedAt'>;

export async function loadSettings(): Promise<SiteSettings> {
  if (!isFirebaseConfigured) return cleanSettings(null);
  return cleanSettings(await getSiteSettings().catch(() => null));
}

export async function loadProjects(opts?: { status?: ProjectStatus; max?: number }): Promise<PlainProject[]> {
  let real: Project[] = [];
  if (isFirebaseConfigured) real = await getProjects().catch(() => []);
  let list: Project[] = real.length ? real : DEMO_PROJECTS;
  if (opts?.status) list = list.filter((p) => p.status === opts.status);
  if (opts?.max) list = list.slice(0, opts.max);
  return list.map(plain);
}

export async function loadProject(id: string): Promise<PlainProject | null> {
  if (isFirebaseConfigured) {
    const p = await getProject(id).catch(() => null);
    if (p) return plain(p);
    // Sample pages only exist while there are no real projects at all.
    const real = await getProjects({ max: 1 }).catch(() => []);
    if (real.length) return null;
  }
  const demo = DEMO_PROJECTS.find((p) => p.id === id);
  return demo ? plain(demo) : null;
}

export async function loadAmenities(): Promise<Amenity[]> {
  let real: Amenity[] = [];
  if (isFirebaseConfigured) real = await getAmenities().catch(() => []);
  return real.length ? real : DEMO_AMENITIES;
}

export function phoneLinks(phone?: string) {
  return {
    tel: phone ? `tel:${phone.replace(/\s/g, '')}` : undefined,
    // WhatsApp always goes to the WhatsApp number (src/lib/whatsapp.ts), whichever phone is shown.
    wa: whatsappUrl(),
  };
}

export const STATUS_LABEL: Record<string, string> = {
  ongoing: 'Ongoing',
  completed: 'Completed',
  upcoming: 'Upcoming',
};

/** Splits admin-entered long text into paragraphs (blank line = new paragraph). */
export function paragraphs(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean);
}
