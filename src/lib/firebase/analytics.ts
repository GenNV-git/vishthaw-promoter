import {
  collection,
  doc,
  addDoc,
  updateDoc,
  serverTimestamp,
  arrayUnion,
} from 'firebase/firestore';
import { requireDb } from './client';
import { COLLECTIONS } from './types';

/**
 * Brochure analytics — deliberately write-light to control Firebase cost.
 *
 * Write budget per brochure read:
 *   1 write  on open        (startSession)
 *   1 write  per page turn  (recordPageView)
 *   1 write  per 10-15s of ACTIVE viewing (heartbeatSession)
 *   1 write  on close       (endSession)
 *
 * What we deliberately do NOT do: write on scroll, on mousemove, or on a
 * 1-second timer. Those patterns are what make Firestore bills explode.
 * Active-time accounting itself lives in the viewer component, which pauses
 * on the Page Visibility API so a backgrounded tab never counts as reading.
 */

export interface StartSessionInput {
  leadId: string;
  brochureId: string;
  projectId?: string;
  sessionId: string;
}

export async function startSession(input: StartSessionInput): Promise<string> {
  const db = requireDb();
  const created = await addDoc(collection(db, COLLECTIONS.brochureSessions), {
    leadId: input.leadId,
    brochureId: input.brochureId,
    projectId: input.projectId || null,
    sessionId: input.sessionId,
    startedAt: serverTimestamp(),
    durationSeconds: 0,
    lastPage: 1,
    pagesViewed: [1],
    downloaded: false,
    createdAt: serverTimestamp(),
  });
  return created.id;
}

/** One event per page turn — powers "most-viewed pages" in the admin. */
export async function recordPageView(params: {
  sessionId: string;
  leadId: string;
  brochureId: string;
  pageNumber: number;
  durationSeconds?: number;
}) {
  const db = requireDb();
  return addDoc(collection(db, COLLECTIONS.pageViews), {
    sessionId: params.sessionId,
    leadId: params.leadId,
    brochureId: params.brochureId,
    pageNumber: params.pageNumber,
    durationSeconds: params.durationSeconds ?? 0,
    startedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  });
}

/** Called on a throttled interval while the tab is visible. */
export async function heartbeatSession(params: {
  sessionDocId: string;
  activeSeconds: number;
  currentPage: number;
}) {
  const db = requireDb();
  return updateDoc(doc(db, COLLECTIONS.brochureSessions, params.sessionDocId), {
    durationSeconds: params.activeSeconds,
    lastPage: params.currentPage,
    pagesViewed: arrayUnion(params.currentPage),
  });
}

export async function markDownloaded(sessionDocId: string) {
  const db = requireDb();
  return updateDoc(doc(db, COLLECTIONS.brochureSessions, sessionDocId), {
    downloaded: true,
  });
}

export async function endSession(params: {
  sessionDocId: string;
  activeSeconds: number;
  lastPage: number;
}) {
  const db = requireDb();
  return updateDoc(doc(db, COLLECTIONS.brochureSessions, params.sessionDocId), {
    endedAt: serverTimestamp(),
    durationSeconds: params.activeSeconds,
    lastPage: params.lastPage,
  });
}

/** Opaque per-opening id. Not derived from the phone number. */
export function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
