import 'server-only';
import { initializeApp, getApps, getApp, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getAuth, type Auth } from 'firebase-admin/auth';

/**
 * SERVER ONLY. The `server-only` import above makes the build FAIL if any
 * client component ever imports this file, so the service account key can
 * never leak into the browser bundle by accident.
 *
 * Required env vars (NOT prefixed NEXT_PUBLIC_ — these are real secrets):
 *   FIREBASE_ADMIN_PROJECT_ID
 *   FIREBASE_ADMIN_CLIENT_EMAIL
 *   FIREBASE_ADMIN_PRIVATE_KEY
 */
function buildAdminApp(): App | null {
  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  // Vercel stores multi-line keys with literal \n, so restore real newlines.
  // Tolerate every way this value gets pasted: with or without surrounding
  // quotes (Vercel's .env import can keep them) and with literal \n sequences
  // instead of real line breaks.
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim()
    .replace(/^["']|["']$/g, '')
    .replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) return null;
  if (getApps().length) return getApp();

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

const adminApp = buildAdminApp();

export const isAdminConfigured = adminApp !== null;

export function adminDb(): Firestore {
  if (!adminApp) {
    throw new Error(
      'Firebase Admin is not configured. Set FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL and FIREBASE_ADMIN_PRIVATE_KEY.'
    );
  }
  return getFirestore(adminApp);
}

export function adminAuth(): Auth {
  if (!adminApp) {
    throw new Error('Firebase Admin is not configured.');
  }
  return getAuth(adminApp);
}
