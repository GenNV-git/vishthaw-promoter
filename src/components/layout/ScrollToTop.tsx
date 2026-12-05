'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Every new page opens at the top. The site scrolls smoothly, which can leave
 * a new page half-way down where the last one ended (and the mobile menu's
 * scroll lock can do the same), so jump to the top instantly on each page
 * change. Back / forward keep the browser's own remembered position, and
 * links to a section (#...) still go to that section.
 */
export function ScrollToTop() {
  const pathname = usePathname();
  const historyNav = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    const onPop = () => {
      historyNav.current = true;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (historyNav.current) {
      historyNav.current = false;
      return;
    }
    if (window.location.hash) return;
    const html = document.documentElement;
    const top = () => {
      const was = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      html.style.scrollBehavior = was;
    };
    top();
    // again once the menu has closed and the new page has laid out
    const raf = requestAnimationFrame(top);
    const t = window.setTimeout(top, 120);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [pathname]);

  return null;
}
