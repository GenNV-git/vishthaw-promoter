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
          // 12% in view, or any part of an element taller than the screen
          // (long blocks on phones would otherwise never reach 12%).
          const tall = e.boundingClientRect.height > window.innerHeight * 0.8;
          if (e.isIntersecting && (e.intersectionRatio >= 0.12 || tall)) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: [0, 0.12] }
    );

    const scan = () =>
      document
        .querySelectorAll('[data-reveal]:not(.is-in), .plan:not(.is-in), .reveal-group:not(.is-in)')
        .forEach((el) => io.observe(el));

    // Sections that are off screen pause their looping animations (see
    // globals.css), so scrolling and loading stay smooth on phones.
    const view = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle('in-view', e.isIntersecting);
        // switch the pausing on only once every section knows whether it is on screen
        root.classList.add('anim-gate');
      },
      { rootMargin: '200px 0px' }
    );
    const watched = new WeakSet<Element>();
    const scanSections = () =>
      document.querySelectorAll('main section, footer').forEach((el) => {
        if (watched.has(el)) return;
        watched.add(el);
        view.observe(el);
      });

    scan();
    scanSections();
    // Content streamed in after navigation gets picked up too.
    const mo = new MutationObserver(() => {
      scan();
      scanSections();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      view.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
