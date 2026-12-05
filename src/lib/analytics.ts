/* ------------------------------------------------------------------
   ANALYTICS - sends events to Google Analytics 4 / Tag Manager (and key ones
   to the Meta Pixel) when
   they are set up (see components/seo/GoogleTags.tsx). Safe to call
   anywhere: it does nothing on the server or when no tag is loaded.
   ------------------------------------------------------------------ */

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

/** Website events that also go to the Meta Pixel as Meta's standard events. */
const META_EVENTS: Record<string, string> = {
  generate_lead: 'Lead',
  click_to_call: 'Contact',
  whatsapp_click: 'Contact',
  email_click: 'Contact',
  get_directions: 'FindLocation',
};

export function trackEvent(name: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  try {
    if (typeof window.gtag === 'function') window.gtag('event', name, params);
    else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event: name, ...params });
  } catch {
    /* analytics must never break the page */
  }
  try {
    // no personal details: only the kind of action and where it happened
    const meta = META_EVENTS[name];
    if (meta && typeof window.fbq === 'function') window.fbq('track', meta, { content_name: name, content_category: String(params.page_path ?? params.project_id ?? '') || undefined });
  } catch {
    /* analytics must never break the page */
  }
}
