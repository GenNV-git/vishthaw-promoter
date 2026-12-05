'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Sends a Meta Pixel PageView each time the visitor moves to another page
 * inside the website. The first page is already counted by the base code in
 * MetaPixel.tsx, so it is skipped here.
 */
export function MetaPixelPageViews() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      window.fbq?.('track', 'PageView');
    } catch {
      /* tracking must never break the page */
    }
  }, [pathname]);
  return null;
}
