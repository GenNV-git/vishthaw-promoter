'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

/**
 * Reports the clicks that matter for a real-estate site as GA4 events:
 * phone calls, WhatsApp, email and directions. Form submissions are
 * reported from submitEnquiry (event "generate_lead").
 */
export function AnalyticsEvents() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      const href = a?.getAttribute('href') ?? '';
      if (!href) return;
      const where = window.location.pathname;
      if (href.startsWith('tel:')) trackEvent('click_to_call', { link_url: href, page_path: where });
      else if (/wa\.me|whatsapp\.com/i.test(href)) trackEvent('whatsapp_click', { link_url: href, page_path: where });
      else if (href.startsWith('mailto:')) trackEvent('email_click', { page_path: where });
      else if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl/i.test(href)) trackEvent('get_directions', { page_path: where });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
  return null;
}
