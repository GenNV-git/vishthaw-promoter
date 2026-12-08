'use client';

import { useEffect } from 'react';

/**
 * Once the opening intro has lifted, switch it off for good, so pages opened
 * later in the visit do not keep the hero waiting for it.
 */
export function IntroCleanup({ css }: { css: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (document.getElementById('vs-intro-done')) return;
      const s = document.createElement('style');
      s.id = 'vs-intro-done';
      s.textContent = css;
      document.head.appendChild(s);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [css]);
  return null;
}
