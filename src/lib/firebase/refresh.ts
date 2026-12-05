import { auth } from './client';

let timer: ReturnType<typeof setTimeout> | null = null;

/**
 * Tells the website to rebuild its public pages now (see /api/revalidate),
 * so anything saved in Admin shows on the site immediately. Several saves in
 * a row are sent as one refresh. Never throws: if it fails, the pages still
 * refresh on their own within a minute.
 */
export function refreshPublicSite(): void {
  if (typeof window === 'undefined') return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    timer = null;
    try {
      const user = auth?.currentUser;
      if (!user) return;
      const token = await user.getIdToken();
      await fetch('/api/revalidate', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    } catch {
      /* the one-minute refresh still applies */
    }
  }, 400);
}

/** Runs a write, then refreshes the public site if it succeeded. */
export async function thenRefresh<T>(write: Promise<T>): Promise<T> {
  const out = await write;
  refreshPublicSite();
  return out;
}
