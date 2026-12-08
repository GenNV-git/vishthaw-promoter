/**
 * True when every required Firebase env var is present. Reads env only, so a
 * page that checks it does not have to download the Firebase SDK.
 */
export const isFirebaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY && process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.NEXT_PUBLIC_FIREBASE_APP_ID
);
