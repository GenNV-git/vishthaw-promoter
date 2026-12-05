import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit as fsLimit,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { requireDb } from './client';
import { thenRefresh } from './refresh';
import {
  COLLECTIONS,
  SITE_SETTINGS_DOC_ID,
  type Project,
  type Brochure,
  type Amenity,
  type SiteSettings,
  type ProjectStatus,
} from './types';

/** Firestore doc -> typed object, with the id folded in. */
function withId<T>(snap: { id: string; data: () => any }): T {
  return { id: snap.id, ...snap.data() } as T;
}

/* ------------------------------------------------------------------ */
/* PROJECTS                                                            */
/* ------------------------------------------------------------------ */

export async function getProjects(options?: {
  status?: ProjectStatus;
  featuredOnly?: boolean;
  max?: number;
}): Promise<Project[]> {
  const db = requireDb();
  const constraints: any[] = [];

  if (options?.status) constraints.push(where('status', '==', options.status));
  if (options?.featuredOnly) constraints.push(where('featured', '==', true));
  constraints.push(orderBy('order', 'asc'));
  if (options?.max) constraints.push(fsLimit(options.max));

  const snap = await getDocs(query(collection(db, COLLECTIONS.projects), ...constraints));
  return snap.docs.map((d) => withId<Project>(d));
}

export async function getProject(id: string): Promise<Project | null> {
  const db = requireDb();
  const snap = await getDoc(doc(db, COLLECTIONS.projects, id));
  return snap.exists() ? withId<Project>(snap) : null;
}

export async function createProject(data: Omit<Project, 'id'>) {
  const db = requireDb();
  return thenRefresh(addDoc(collection(db, COLLECTIONS.projects), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
}

export async function updateProject(id: string, data: Partial<Project>) {
  const db = requireDb();
  return thenRefresh(updateDoc(doc(db, COLLECTIONS.projects, id), {
    ...data,
    updatedAt: serverTimestamp(),
  }));
}

export async function deleteProject(id: string) {
  const db = requireDb();
  return thenRefresh(deleteDoc(doc(db, COLLECTIONS.projects, id)));
}

/* ------------------------------------------------------------------ */
/* BROCHURES                                                           */
/* ------------------------------------------------------------------ */

/**
 * Public callers must pass publishedOnly: true. Security rules enforce this
 * too, but filtering here avoids a permission error on the client.
 */
export async function getBrochures(options?: {
  publishedOnly?: boolean;
  max?: number;
}): Promise<Brochure[]> {
  const db = requireDb();
  const constraints: any[] = [];
  if (options?.publishedOnly) constraints.push(where('published', '==', true));
  constraints.push(orderBy('order', 'asc'));
  if (options?.max) constraints.push(fsLimit(options.max));

  const snap = await getDocs(query(collection(db, COLLECTIONS.brochures), ...constraints));
  return snap.docs.map((d) => withId<Brochure>(d));
}

export async function getBrochure(id: string): Promise<Brochure | null> {
  const db = requireDb();
  const snap = await getDoc(doc(db, COLLECTIONS.brochures, id));
  return snap.exists() ? withId<Brochure>(snap) : null;
}

export async function createBrochure(data: Omit<Brochure, 'id'>) {
  const db = requireDb();
  return thenRefresh(addDoc(collection(db, COLLECTIONS.brochures), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }));
}

export async function updateBrochure(id: string, data: Partial<Brochure>) {
  const db = requireDb();
  return thenRefresh(updateDoc(doc(db, COLLECTIONS.brochures, id), {
    ...data,
    updatedAt: serverTimestamp(),
  }));
}

export async function deleteBrochure(id: string) {
  const db = requireDb();
  return thenRefresh(deleteDoc(doc(db, COLLECTIONS.brochures, id)));
}

/**
 * Derives the filter chips from live data rather than a hardcoded list,
 * so a new category typed in the admin appears on /brochures automatically.
 */
export function deriveCategories(brochures: Brochure[]): string[] {
  const set = new Set<string>();
  brochures.forEach((b) => {
    if (b.category?.trim()) set.add(b.category.trim());
  });
  return Array.from(set).sort();
}

/* ------------------------------------------------------------------ */
/* AMENITIES                                                           */
/* ------------------------------------------------------------------ */

export async function getAmenities(): Promise<Amenity[]> {
  const db = requireDb();
  const snap = await getDocs(
    query(collection(db, COLLECTIONS.amenities), orderBy('order', 'asc'))
  );
  return snap.docs.map((d) => withId<Amenity>(d));
}

export async function createAmenity(data: Omit<Amenity, 'id'>) {
  const db = requireDb();
  return thenRefresh(addDoc(collection(db, COLLECTIONS.amenities), data));
}

export async function updateAmenity(id: string, data: Partial<Amenity>) {
  const db = requireDb();
  return thenRefresh(updateDoc(doc(db, COLLECTIONS.amenities, id), data));
}

export async function deleteAmenity(id: string) {
  const db = requireDb();
  return thenRefresh(deleteDoc(doc(db, COLLECTIONS.amenities, id)));
}

/* ------------------------------------------------------------------ */
/* SITE SETTINGS (single document)                                     */
/* ------------------------------------------------------------------ */

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const db = requireDb();
  const snap = await getDoc(doc(db, COLLECTIONS.siteSettings, SITE_SETTINGS_DOC_ID));
  return snap.exists() ? (snap.data() as SiteSettings) : null;
}

export async function updateSiteSettings(data: Partial<SiteSettings>) {
  const db = requireDb();
  return thenRefresh(updateDoc(doc(db, COLLECTIONS.siteSettings, SITE_SETTINGS_DOC_ID), {
    ...data,
    updatedAt: serverTimestamp(),
  }));
}
