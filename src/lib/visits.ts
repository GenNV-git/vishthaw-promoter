/* ------------------------------------------------------------------
   VISITS - who is visiting, from where (approximately), and how they
   found the site. Recorded by components/seo/VisitTracker.tsx through
   /api/visit, shown in Admin -> Visitors and on each enquiry.

   Cookies (first-party, 30 days, renewed on each visit):
     vs_vid  anonymous visitor id - recognises the same browser coming back
     vs_vn   how many visits this browser has made
   The IP address and approximate location are read on the server from
   each request (Vercel adds the location); cookies don't hold them.
   localStorage vsNoTrack = "1" switches recording off on that device
   (Admin -> Visitors, or the button on the privacy page).
   ------------------------------------------------------------------ */

import type { VisitSource, VisitorSnapshot } from '@/lib/firebase/types';

export const RETENTION_DAYS = 30;
const VID = 'vs_vid';
const VN = 'vs_vn';
const SID = 'vsSid';
const SNAP = 'vsVisitor';
const NO_TRACK = 'vsNoTrack';
const ID_RE = /^[a-z0-9-]{8,40}$/i;

export const isId = (v: unknown): v is string => typeof v === 'string' && ID_RE.test(v);

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `v${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

function getCookie(name: string) {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}
function setCookie(name: string, value: string) {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${RETENTION_DAYS * 86400}; Path=/; SameSite=Lax${secure}`;
}

export function trackingOff(): boolean {
  try {
    return localStorage.getItem(NO_TRACK) === '1';
  } catch {
    return false;
  }
}
export function setTrackingOff(off: boolean) {
  try {
    if (off) localStorage.setItem(NO_TRACK, '1');
    else localStorage.removeItem(NO_TRACK);
  } catch {
    /* storage blocked */
  }
}

/** Visitor id (cookie), this visit's id (tab session) and the visit number. */
export function visitIds(): { vid: string; sid: string; visitNumber: number; firstPage: boolean } {
  let vid = getCookie(VID);
  if (!isId(vid)) vid = newId();
  let sid: string | null = null;
  try {
    sid = sessionStorage.getItem(SID);
  } catch {
    /* ignore */
  }
  const firstPage = !isId(sid);
  let visitNumber = Math.max(1, Number(getCookie(VN)) || 1);
  if (firstPage) {
    sid = newId();
    visitNumber = getCookie(VN) ? visitNumber + 1 : 1;
    try {
      sessionStorage.setItem(SID, sid);
    } catch {
      /* ignore */
    }
  }
  setCookie(VID, vid);
  setCookie(VN, String(Math.min(visitNumber, 9999)));
  return { vid, sid: sid as string, visitNumber, firstPage };
}

const UTM_NAMES: Record<string, string> = {
  ig: 'Instagram',
  instagram: 'Instagram',
  fb: 'Facebook',
  facebook: 'Facebook',
  wa: 'WhatsApp',
  whatsapp: 'WhatsApp',
  brochure: 'Brochure QR',
  qr: 'QR code',
  google: 'Google',
  gbp: 'Google Business Profile',
  youtube: 'YouTube',
  yt: 'YouTube',
};

/** How this visit found the site: tagged link, ad click, app, website or direct. */
export function sourceOf(href: string, referrer: string, ua: string): VisitSource {
  let url: URL | null = null;
  try {
    url = new URL(href);
  } catch {
    /* ignore */
  }
  const p = url?.searchParams;
  const utm = p?.get('utm_source')?.trim();
  if (utm) {
    const key = utm.toLowerCase();
    return {
      label: UTM_NAMES[key] ?? utm.slice(0, 40),
      medium: p?.get('utm_medium')?.slice(0, 40) || null,
      campaign: p?.get('utm_campaign')?.slice(0, 60) || null,
      referrer: null,
    };
  }
  if (p?.get('gclid') || p?.get('gbraid') || p?.get('wbraid')) return { label: 'Google Ads', medium: 'cpc', campaign: null, referrer: null };
  if (/Instagram/i.test(ua)) return { label: 'Instagram', medium: 'app', campaign: null, referrer: null };
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return { label: 'Facebook', medium: 'app', campaign: null, referrer: null };
  if (p?.get('fbclid')) return { label: 'Facebook / Instagram', medium: 'link', campaign: null, referrer: null };

  let host = '';
  try {
    host = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : '';
  } catch {
    /* ignore */
  }
  if (!host || (url && host === url.hostname.replace(/^www\./, ''))) {
    return { label: 'Direct', medium: 'typed, bookmark or WhatsApp', campaign: null, referrer: null };
  }
  const known: [RegExp, string, string][] = [
    [/(^|\.)google\./, 'Google', 'search'],
    [/(^|\.)bing\.com$/, 'Bing', 'search'],
    [/duckduckgo\.com$/, 'DuckDuckGo', 'search'],
    [/instagram\.com$/, 'Instagram', 'social'],
    [/(facebook\.com|fb\.com|fb\.me)$/, 'Facebook', 'social'],
    [/(youtube\.com|youtu\.be)$/, 'YouTube', 'social'],
    [/(whatsapp\.com|wa\.me)$/, 'WhatsApp', 'social'],
    [/(t\.co|x\.com|twitter\.com)$/, 'X (Twitter)', 'social'],
    [/linkedin\.com$/, 'LinkedIn', 'social'],
  ];
  for (const [re, label, medium] of known) if (re.test(host)) return { label, medium, campaign: null, referrer: host };
  return { label: host.slice(0, 60), medium: 'website', campaign: null, referrer: host.slice(0, 80) };
}

/** Readable page names for the team. */
export function pageName(path: string): string {
  if (path === '/') return 'Home';
  const plots = path.match(/^\/projects\/([^/]+)\/plots/);
  if (plots) return `3D plot picker (${titleCase(plots[1])})`;
  const proj = path.match(/^\/projects\/([^/]+)/);
  if (proj) return titleCase(proj[1]);
  const named: Record<string, string> = {
    '/projects': 'Projects',
    '/brochures': 'Brochures',
    '/about': 'About',
    '/amenities': 'Amenities',
    '/emi-calculator': 'EMI calculator',
    '/contact': 'Contact',
    '/enquire': 'Enquire',
    '/privacy': 'Privacy',
  };
  return named[path] ?? path.slice(0, 60);
}
const titleCase = (slug: string) => slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 60);

/* ---------- the current visit, kept for enquiries ---------- */

export function saveSnapshot(s: VisitorSnapshot) {
  try {
    sessionStorage.setItem(SNAP, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function readSnapshot(): VisitorSnapshot | null {
  try {
    const raw = typeof window !== 'undefined' ? sessionStorage.getItem(SNAP) : null;
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<VisitorSnapshot>;
    if (!isId(v.vid)) return null;
    const str = (x: unknown, n: number) => (typeof x === 'string' && x ? x.slice(0, n) : null);
    return {
      vid: v.vid,
      visitNumber: typeof v.visitNumber === 'number' ? Math.min(9999, Math.max(1, Math.round(v.visitNumber))) : 1,
      ip: str(v.ip, 64),
      city: str(v.city, 80),
      region: str(v.region, 80),
      country: str(v.country, 80),
      postalCode: str(v.postalCode, 16),
      device: str(v.device, 20) ?? 'Unknown',
      os: str(v.os, 30),
      browser: str(v.browser, 30),
      source: str(v.source, 80) ?? 'Direct',
      pages: Array.isArray(v.pages) ? v.pages.filter((x): x is string => typeof x === 'string').slice(-20).map((x) => x.slice(0, 80)) : [],
    };
  } catch {
    return null;
  }
}

/** "Chennai, Tamil Nadu · 600001" */
export function placeLine(v: { city?: string | null; region?: string | null; country?: string | null; postalCode?: string | null }) {
  const parts = [v.city, v.region, v.country && v.country !== 'India' ? v.country : null].filter(Boolean);
  const place = parts.length ? parts.join(', ') : 'Location unknown';
  return v.postalCode ? `${place} · ${v.postalCode}` : place;
}
