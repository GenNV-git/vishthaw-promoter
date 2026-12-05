import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAuth, type Auth } from 'firebase/auth';

/**
 * All values come from .env.local — never hardcode keys.
 * NEXT_PUBLIC_* vars are exposed to the browser by design; that is safe for
 * Firebase *client* config (it is not a secret). Access is controlled by
 * firestore.rules / storage.rules, NOT by hiding these values.
 * The Admin SDK service account key must NEVER appear in this app.
 */
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

/** True when every required env var is present. Lets the UI degrade gracefully. */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

// Reuse the existing app during Next.js hot reload instead of re-initializing.
const app: FirebaseApp | null = isFirebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const firebaseApp = app;
export const db: Firestore | null = app ? getFirestore(app) : null;
export const storage: FirebaseStorage | null = app ? getStorage(app) : null;
export const auth: Auth | null = app ? getAuth(app) : null;

/**
 * Use inside data helpers so a missing/incorrect .env.local produces one clear
 * error instead of a confusing "null is not an object" deep in Firestore.
 */
export function requireDb(): Firestore {
  if (!db) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env.local and fill in your Firebase project values.'
    );
  }
  return db;
}

export function requireStorage(): FirebaseStorage {
  if (!storage) {
    throw new Error('Firebase Storage is not configured. Check your .env.local values.');
  }
  return storage;
}

export function requireAuth(): Auth {
  if (!auth) {
    throw new Error('Firebase Auth is not configured. Check your .env.local values.');
  }
  return auth;
}
