import { NextResponse } from 'next/server';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { adminDb, isAdminConfigured } from '@/lib/firebase/admin';
import { COLLECTIONS } from '@/lib/firebase/types';
import { RETENTION_DAYS, isId, pageName } from '@/lib/visits';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/visit  { sid, vid, visitNumber, path, first?, source?, landing? }
 *   -> { ip, city, region, country, postalCode, device, os, browser }
 *
 * Records one page view of a visit in Firestore `visits/{sid}` (Admin SDK;
 * only admins can read it). The IP address comes from the request and the
 * approximate city / state / PIN / country from Vercel's IP geolocation
 * headers - nothing is read from the visitor's cookies except the
 * anonymous visitor id. Visits are deleted after 30 days (expireAt; a few
 * requests also clear expired visits). Bots and link previews are skipped.
 */

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|whatsapp\/|curl|wget|python-requests/i;

// Indian states and union territories (ISO 3166-2:IN codes Vercel sends)
const IN_STATES: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar',
  CH: 'Chandigarh', CT: 'Chhattisgarh', CG: 'Chhattisgarh', DH: 'Dadra and Nagar Haveli and Daman and Diu',
  DN: 'Dadra and Nagar Haveli', DD: 'Daman and Diu', DL: 'Delhi', GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana',
  HP: 'Himachal Pradesh', JK: 'Jammu and Kashmir', JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh',
  LD: 'Lakshadweep', MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya', MZ: 'Mizoram',
  NL: 'Nagaland', OR: 'Odisha', OD: 'Odisha', PY: 'Puducherry', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim',
  TN: 'Tamil Nadu', TG: 'Telangana', TS: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh', UT: 'Uttarakhand',
  UK: 'Uttarakhand', WB: 'West Bengal',
};
let countryNames: Intl.DisplayNames | null = null;
function countryName(code: string | null) {
  if (!code) return null;
  try {
    countryNames ??= new Intl.DisplayNames(['en'], { type: 'region' });
    return countryNames.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

function decode(v: string | null) {
  if (!v) return null;
  try {
    return decodeURIComponent(v).slice(0, 80);
  } catch {
    return v.slice(0, 80);
  }
}

function deviceOf(ua: string) {
  const device = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua) ? 'Tablet' : /Mobi|iPhone|iPod|Android/i.test(ua) ? 'Mobile' : 'Desktop';
  const os = /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua)
      ? 'iOS'
      : /Windows/i.test(ua)
        ? 'Windows'
        : /Mac OS X|Macintosh/i.test(ua)
          ? 'macOS'
          : /CrOS/i.test(ua)
            ? 'ChromeOS'
            : /Linux/i.test(ua)
              ? 'Linux'
              : null;
  const browser = /Instagram/i.test(ua)
    ? 'Instagram app'
    : /FBAN|FBAV|FB_IAB/i.test(ua)
      ? 'Facebook app'
      : /SamsungBrowser/i.test(ua)
        ? 'Samsung Internet'
        : /EdgA?\//i.test(ua)
          ? 'Edge'
          : /OPR\/|Opera/i.test(ua)
            ? 'Opera'
            : /Firefox|FxiOS/i.test(ua)
              ? 'Firefox'
              : /CriOS|Chrome/i.test(ua)
                ? 'Chrome'
                : /Safari/i.test(ua)
                  ? 'Safari'
                  : null;
  return { device, os, browser };
}

/* gentle abuse limit per server instance: per visitor, with a loose cap per IP
   (mobile networks put thousands of phones behind one IP address) */
const hits = new Map<string, number[]>();
function over(key: string, max: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  if (hits.size > 20000) hits.clear();
  hits.set(key, list);
  return list.length > max;
}

const clip = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);

export async function POST(request: Request) {
  const h = request.headers;
  const ua = h.get('user-agent') ?? '';
  if (BOT.test(ua)) return new NextResponse(null, { status: 204 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const { sid, vid } = body ?? {};
  const path = typeof body?.path === 'string' && body.path.startsWith('/') ? body.path.split('?')[0].slice(0, 200) : null;
  if (!isId(sid) || !isId(vid) || !path || path.startsWith('/admin')) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  const visitNumber = Math.min(9999, Math.max(1, Math.round(Number(body.visitNumber) || 1)));

  const ip = (h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? '').trim().slice(0, 64) || null;
  if (over(`ip:${ip ?? 'anon'}`, 3000) || over(`v:${vid}`, 150)) return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });

  const countryCode = h.get('x-vercel-ip-country');
  const regionCode = h.get('x-vercel-ip-country-region');
  const geo = {
    ip,
    city: decode(h.get('x-vercel-ip-city')),
    region: regionCode ? (countryCode === 'IN' ? IN_STATES[regionCode.toUpperCase()] ?? regionCode : regionCode) : null,
    country: countryName(countryCode),
    postalCode: clip(h.get('x-vercel-ip-postal-code'), 16),
    ...deviceOf(ua),
  };

  if (!isAdminConfigured) return NextResponse.json(geo);

  try {
    const db = adminDb();
    const ref = db.collection(COLLECTIONS.visits).doc(sid);
    const now = Date.now();
    const data: Record<string, unknown> = {
      vid,
      visitNumber,
      ...geo,
      pages: FieldValue.arrayUnion({ path, at: now }),
      pageCount: FieldValue.increment(1),
      lastSeenAt: FieldValue.serverTimestamp(),
      // deleted 30 days after the visitor's last page view
      expireAt: Timestamp.fromMillis(now + RETENTION_DAYS * 86400_000),
    };
    if (body.first === true) {
      const s = body.source ?? {};
      data.source = {
        label: clip(s.label, 60) ?? 'Direct',
        medium: clip(s.medium, 40),
        campaign: clip(s.campaign, 60),
        referrer: clip(s.referrer, 80),
      };
      data.landing = path;
      data.startedAt = FieldValue.serverTimestamp();
    }
    await ref.set(data, { merge: true });

    // now and then, clear visits older than 30 days
    if (Math.random() < 0.05) {
      const old = await db.collection(COLLECTIONS.visits).where('expireAt', '<', Timestamp.now()).limit(100).get();
      if (!old.empty) {
        const batch = db.batch();
        old.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    }
  } catch (err) {
    console.error('[visit]', err);
  }

  return NextResponse.json({ ...geo, page: pageName(path) });
}
