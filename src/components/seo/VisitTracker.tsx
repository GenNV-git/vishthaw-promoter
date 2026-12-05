'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { pageName, readSnapshot, saveSnapshot, sourceOf, trackingOff, visitIds } from '@/lib/visits';

/**
 * VISIT-TRACKER - records each page of a visit through /api/visit (IP and
 * approximate location are added on the server). Public pages only; never
 * on a device that has switched recording off. Keeps a copy of the visit in
 * this tab so an enquiry can carry it (lib/firebase/leads.ts).
 */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin') || trackingOff()) return;
    let cancelled = false;
    const { vid, sid, visitNumber, firstPage } = visitIds();
    const source = firstPage ? sourceOf(location.href, document.referrer, navigator.userAgent) : undefined;
    const prev = readSnapshot();

    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ sid, vid, visitNumber, path: pathname, first: firstPage, source }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((geo) => {
        if (cancelled || !geo) return;
        const pages = [...(prev?.vid === vid ? prev.pages : []), pageName(pathname)].filter((p, i, a) => i === 0 || p !== a[i - 1]);
        saveSnapshot({
          vid,
          visitNumber,
          ip: geo.ip ?? null,
          city: geo.city ?? null,
          region: geo.region ?? null,
          country: geo.country ?? null,
          postalCode: geo.postalCode ?? null,
          device: geo.device ?? 'Unknown',
          os: geo.os ?? null,
          browser: geo.browser ?? null,
          source: source?.label ?? prev?.source ?? 'Direct',
          pages: pages.slice(-20),
        });
      })
      .catch(() => {
        /* recording must never affect the page */
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
}
