import {
  collection,
  getDocs,
  query,
  orderBy,
  limit as fsLimit,
  doc,
  deleteDoc,
  updateDoc,
  where,
  writeBatch,
  Timestamp,
  getCountFromServer,
} from 'firebase/firestore';
import { requireDb } from './client';
import {
  COLLECTIONS,
  type Lead,
  type Enquiry,
  type BrochureSession,
  type EnquiryStatus,
  type DistanceCheckLog,
  type VisitLog,
} from './types';

/**
 * These helpers run in the admin dashboard only. Every one of them requires
 * an authenticated user carrying the `admin` custom claim — firestore.rules
 * rejects them otherwise, so a leaked bundle grants no data access.
 */

function withId<T>(snap: { id: string; data: () => any }): T {
  return { id: snap.id, ...snap.data() } as T;
}

/* ------------------------------- LEADS -------------------------------- */

export async function getLeads(max = 500): Promise<Lead[]> {
  const db = requireDb();
  const snap = await getDocs(
    query(collection(db, COLLECTIONS.leads), orderBy('createdAt', 'desc'), fsLimit(max))
  );
  return snap.docs.map((d) => withId<Lead>(d));
}

/**
 * Deletes a lead AND its analytics trail, so "delete my data" is honest
 * rather than leaving orphaned sessions keyed to the same person.
 */
export async function deleteLeadAndActivity(leadId: string): Promise<void> {
  const db = requireDb();
  const batch = writeBatch(db);

  const [sessions, views] = await Promise.all([
    getDocs(query(collection(db, COLLECTIONS.brochureSessions), where('leadId', '==', leadId))),
    getDocs(query(collection(db, COLLECTIONS.pageViews), where('leadId', '==', leadId))),
  ]);

  sessions.docs.forEach((d) => batch.delete(d.ref));
  views.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(doc(db, COLLECTIONS.leads, leadId));

  await batch.commit();
}

/* ----------------------------- ENQUIRIES ------------------------------ */

export async function getEnquiries(max = 500): Promise<Enquiry[]> {
  const db = requireDb();
  const snap = await getDocs(
    query(collection(db, COLLECTIONS.enquiries), orderBy('createdAt', 'desc'), fsLimit(max))
  );
  return snap.docs.map((d) => withId<Enquiry>(d));
}

/* ------------------------------- VISITS -------------------------------- */

/** Recent website visits (IP + approximate location), newest first. */
/**
 * Visits active since a date, newest first, at most `max` of them, plus the
 * true number of visits in that period (a count query: 1 read per 1,000
 * visits), so the page stays quick even with thousands of visits a day.
 */
export async function getVisits(since: Date, max = 2000): Promise<{ visits: VisitLog[]; total: number }> {
  const db = requireDb();
  const inRange = query(collection(db, COLLECTIONS.visits), where('lastSeenAt', '>=', Timestamp.fromDate(since)));
  const [snap, count] = await Promise.all([
    getDocs(query(inRange, orderBy('lastSeenAt', 'desc'), fsLimit(max))),
    getCountFromServer(inRange).catch(() => null),
  ]);
  const visits = snap.docs.map((d) => withId<VisitLog>(d));
  return { visits, total: count?.data().count ?? visits.length };
}

/** Visits whose 30 days are up (the website also clears these by itself). */
export async function getExpiredVisits(max = 400): Promise<VisitLog[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, COLLECTIONS.visits), where('expireAt', '<', Timestamp.now()), fsLimit(max)));
  return snap.docs.map((d) => withId<VisitLog>(d));
}

/** Deletes visits whose 30 days are up (the website also does this by itself). */
export async function deleteExpiredVisits(list: VisitLog[]): Promise<number> {
  const db = requireDb();
  const now = Date.now();
  const old = list.filter((v) => v.expireAt && v.expireAt.toMillis() < now).slice(0, 400);
  if (!old.length) return 0;
  const batch = writeBatch(db);
  old.forEach((v) => batch.delete(doc(db, COLLECTIONS.visits, v.id)));
  await batch.commit();
  return old.length;
}

/* -------------------------- DISTANCE CHECKS -------------------------- */

/** Anonymous "How far is it from me?" checks, newest first. */
export async function getDistanceChecks(max = 500): Promise<DistanceCheckLog[]> {
  const db = requireDb();
  const snap = await getDocs(
    query(collection(db, COLLECTIONS.distanceChecks), orderBy('createdAt', 'desc'), fsLimit(max))
  );
  return snap.docs.map((d) => withId<DistanceCheckLog>(d));
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus) {
  const db = requireDb();
  return updateDoc(doc(db, COLLECTIONS.enquiries, id), { status });
}

export async function deleteEnquiry(id: string) {
  const db = requireDb();
  return deleteDoc(doc(db, COLLECTIONS.enquiries, id));
}

/* ----------------------------- ANALYTICS ------------------------------ */

export async function getSessions(max = 1000): Promise<BrochureSession[]> {
  const db = requireDb();
  const snap = await getDocs(
    query(
      collection(db, COLLECTIONS.brochureSessions),
      orderBy('createdAt', 'desc'),
      fsLimit(max)
    )
  );
  return snap.docs.map((d) => withId<BrochureSession>(d));
}

export interface OverallStats {
  totalLeads: number;
  totalSessions: number;
  uniqueViewers: number;
  totalDownloads: number;
  averageDurationSeconds: number;
}

/** Computed from one sessions read rather than many per-brochure queries. */
export function computeOverallStats(
  leads: Lead[],
  sessions: BrochureSession[]
): OverallStats {
  const withDuration = sessions.filter((s) => (s.durationSeconds ?? 0) > 0);
  const totalDuration = withDuration.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0);

  return {
    totalLeads: leads.length,
    totalSessions: sessions.length,
    uniqueViewers: new Set(sessions.map((s) => s.leadId)).size,
    totalDownloads: sessions.filter((s) => s.downloaded).length,
    averageDurationSeconds: withDuration.length
      ? Math.round(totalDuration / withDuration.length)
      : 0,
  };
}

export interface BrochureStats {
  brochureId: string;
  views: number;
  uniqueViewers: number;
  downloads: number;
  averageDurationSeconds: number;
  averagePagesViewed: number;
}

export function computeBrochureStats(sessions: BrochureSession[]): BrochureStats[] {
  const grouped = new Map<string, BrochureSession[]>();
  sessions.forEach((s) => {
    const list = grouped.get(s.brochureId) ?? [];
    list.push(s);
    grouped.set(s.brochureId, list);
  });

  return Array.from(grouped.entries())
    .map(([brochureId, list]) => {
      const timed = list.filter((s) => (s.durationSeconds ?? 0) > 0);
      const totalDuration = timed.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0);
      const totalPages = list.reduce((sum, s) => sum + (s.pagesViewed?.length ?? 0), 0);
      return {
        brochureId,
        views: list.length,
        uniqueViewers: new Set(list.map((s) => s.leadId)).size,
        downloads: list.filter((s) => s.downloaded).length,
        averageDurationSeconds: timed.length ? Math.round(totalDuration / timed.length) : 0,
        averagePagesViewed: list.length ? Math.round((totalPages / list.length) * 10) / 10 : 0,
      };
    })
    .sort((a, b) => b.views - a.views);
}

/** "4m 12s" / "48s" — used across the leads and analytics tables. */
export function formatDuration(seconds: number): string {
  if (!seconds) return '—';
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

/** Firestore Timestamp | undefined -> readable date. */
export function formatDate(ts?: { toDate: () => Date } | null): string {
  if (!ts?.toDate) return '—';
  return ts.toDate().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
