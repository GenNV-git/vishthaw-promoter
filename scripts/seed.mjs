/**
 * Vishthaw Promoters — seed script
 *
 * Pre-fills Firestore with the same starting content the website shows
 * before Firebase is set up (src/lib/site-data.ts), so you don't retype it
 * into the admin dashboard.
 *
 * Run:  npm run seed
 *
 * Safe to run more than once: every document uses a fixed ID and is written
 * with merge, so re-running updates rather than duplicating. Anything you
 * have already edited in the admin dashboard for these same fields WILL be
 * overwritten, so seed first, then edit.
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');

/* ---------- read .env.local without extra dependencies ---------- */
function loadEnv() {
  let raw;
  try {
    raw = readFileSync(resolve(projectRoot, '.env.local'), 'utf8');
  } catch {
    console.error('\n✖ Could not find .env.local in the project root.');
    console.error('  Copy .env.example to .env.local and fill it in first.\n');
    process.exit(1);
  }

  const env = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    // Strip surrounding quotes, then restore escaped newlines in the key.
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value.replace(/\\n/g, '\n');
  }
  return env;
}

const env = loadEnv();

const projectId = env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = env.FIREBASE_ADMIN_PRIVATE_KEY;

if (!projectId || !clientEmail || !privateKey) {
  console.error('\n✖ Missing Firebase Admin credentials in .env.local.');
  console.error('  Needed: FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL,');
  console.error('          FIREBASE_ADMIN_PRIVATE_KEY\n');
  process.exit(1);
}

initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore();

const now = FieldValue.serverTimestamp();

/* ------------------------------------------------------------------ */
/* CONTENT — the same as the starting content in src/lib/site-data.ts  */
/* ------------------------------------------------------------------ */

const siteSettings = {
  heroHeadline: 'Building Trust. Creating Future.',
  heroSubheadline:
    'DTCP approved villa plots near GST Road, Chengalpattu, from a developer that has delivered more than 20 layouts and served 2,000+ families since 2008.',
  heroImage: '',
  logo: '/brand/vishthaw-logo.png',
  aboutTitle: 'About Vishthaw Promoters',
  aboutText: [
    'Vishthaw Promoters is a Chennai-based real estate developer creating legally compliant, well-planned residential layouts that stand the test of time. We turn raw land into organised communities with proper roads, clear documents and strong future value.',
    '',
    'From land acquisition to layout approval and development, our approach is rooted in transparency, quality and trust. Every project is planned with purpose: for living, for growth and for generations to come.',
  ].join('\n'),
  aboutImage: '',
  contact: {
    address: 'Second Floor, Flat #6, W368, East Main Road, Anna Nagar West Extn, Chennai 600101',
    phones: ['+91 77088 56606', '+91 74484 46400'],
    email: 'vishthawbuildersandpromoter@gmail.com',
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d249077.465714996!2d79.8550318!3d12.7241587!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52fb56103aaaab%3A0xcd8a246ebed1c0cb!2sGreen%20Paradise!5e0!3m2!1sen!2sin!4v1767086985035!5m2!1sen!2sin',
    hours: '',
  },
  social: {
    facebook: 'https://www.facebook.com/vishthawbuildersandpromoter/',
    instagram: 'https://www.instagram.com/vishthaw_promoter/',
    linkedin: '',
    youtube: 'https://youtube.com/@vishthawbuildersandpromoter',
  },
};

const amenities = [
  { id: 'blacktop-roads', title: 'Black-top roads', icon: 'Route', description: 'Every plot opens onto a 23 to 40 ft black-top road, so building materials arrive easily from day one.' },
  { id: 'electricity', title: 'Electricity lines', icon: 'Zap', description: 'Power lines run along the roads, so your connection is quick to arrange when you build.' },
  { id: 'gated', title: 'Gated community', icon: 'DoorClosed', description: 'A single, gated entrance keeps the layout calm and secure for the families who live there.' },
  { id: 'street-lights', title: 'Street lights', icon: 'Lamp', description: 'Lit roads from the arch to the last plot, for safe evening walks.' },
  { id: 'security', title: '24 × 7 security', icon: 'ShieldCheck', description: 'Round-the-clock security watches the layout while you plan and build.' },
  { id: 'cctv', title: 'CCTV surveillance', icon: 'Cctv', description: 'Cameras cover the entrance and main roads with real-time monitoring.' },
  { id: 'dtcp', title: 'DTCP approved', icon: 'FileCheck', description: 'Approved layout with clear titles, so registration and building permission are straightforward.' },
  { id: 'park', title: 'Park', icon: 'Trees', description: 'Green open space inside the layout for children to play and elders to unwind.' },
  { id: 'ground-water', title: 'Ground water', icon: 'Droplets', description: 'Good ground water at the site, ready for your borewell when you build.' },
  { id: 'maintenance', title: 'Free maintenance', icon: 'Wrench', description: 'We look after the roads, lights and common areas free of charge after you buy, with lifetime customer support.' },
  { id: 'gst-road', title: 'Near GST Road', icon: 'MapPinned', description: 'Minutes from the Chennai–Trichy highway, Chengalpattu junction and Mahindra World City.' },
].map((a, order) => ({ ...a, order }));

const projects = [
  {
    id: 'green-paradise',
    name: 'Vishthaw Green Paradise',
    location: 'Sri Ramakrishna Nagar, Thimmavaram, Chengalpattu',
    category: 'Villa plots',
    description: [
      'Sri Ramakrishna Nagar is a DTCP approved residential layout in Thimmavaram, a fast-growing corridor of Chengalpattu just off GST Road. Villa plots range from 875 to 2,400 sq ft, every one opening onto a 23 to 40 ft black-top road, inside a gated community with street lights, electricity lines, CCTV and a park.',
      '',
      'The location keeps daily life simple: JSP Hospital is 8 minutes away and three schools are within 8 minutes, Chengalpattu Medical College is 18 minutes and Mahindra World City 20 minutes, with GST Road, Chengalpattu junction and the Kilambakkam bus terminus within easy reach. Families can start building straight away, and investors value Chengalpattu’s steady growth along GST Road.',
    ].join('\n'),
    coverImage: '/img/green-paradise-render.webp',
    galleryImages: [
      '/img/green-paradise-entrance.webp',
      '/img/green-paradise-render.webp',
      ...[1, 2, 3, 4, 5, 6, 7].map((n) => `/img/green-paradise/site-${n}.webp`),
    ],
    status: 'ongoing',
    amenities: amenities.map((a) => a.id),
    featured: true,
    order: 0,
  },
];

/* ------------------------------------------------------------------ */
/* WRITE                                                               */
/* ------------------------------------------------------------------ */

async function seed() {
  console.log(`\nSeeding Firestore for project: ${projectId}\n`);

  await db
    .collection('siteSettings')
    .doc('global')
    .set({ ...siteSettings, updatedAt: now }, { merge: true });
  console.log('  ✓ siteSettings/global');

  const batch = db.batch();

  for (const { id, ...data } of amenities) {
    batch.set(db.collection('amenities').doc(id), data, { merge: true });
  }
  console.log(`  ✓ ${amenities.length} amenities`);

  for (const { id, ...data } of projects) {
    batch.set(
      db.collection('projects').doc(id),
      { ...data, createdAt: now, updatedAt: now },
      { merge: true }
    );
  }
  console.log(`  ✓ ${projects.length} projects`);

  await batch.commit();

  console.log('\nDone.\n');
  console.log('Next steps:');
  console.log('  1. Upload the Green Paradise brochure in /admin -> Brochures');
  console.log('     (public/brochures/green-paradise-brochure.pdf) so leads are tracked.');
  console.log('  2. Add office hours in /admin -> Site Settings.\n');

  process.exit(0);
}

seed().catch((err) => {
  console.error('\n✖ Seeding failed:', err.message);
  console.error('  Check your service account credentials and that Firestore');
  console.error('  has been created in the Firebase console.\n');
  process.exit(1);
});
