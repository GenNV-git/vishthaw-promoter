'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * One observer for the whole site. Any element with a `data-reveal`
 * attribute (up | left | right | scale | clip | fade) animates in the first
 * time it scrolls into view. Elements with the `plan` class (the layout-plan
 * graphic) and `.reveal-group` containers get `is-in` the same way.
 *
 * Mounted once in the public layout; re-scans after every page change.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('reveal-ready');

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );

    const scan = () =>
      document
        .querySelectorAll('[data-reveal]:not(.is-in), .plan:not(.is-in), .reveal-group:not(.is-in)')
        .forEach((el) => io.observe(el));

    scan();
    // Content streamed in after navigation gets picked up too.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
