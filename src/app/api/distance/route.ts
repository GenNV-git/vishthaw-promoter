import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb, isAdminConfigured } from '@/lib/firebase/admin';
import { COLLECTIONS } from '@/lib/firebase/types';
import { locationByLayoutId } from '@/lib/layouts/locations';
import { LOCAL_KMH, distanceBand, type DistanceResult } from '@/lib/distance';
import { findKnownPlace } from '@/lib/places-tn';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/distance  { layoutId, projectId?, lat, lng }  or  { layoutId, projectId?, q }
 *   -> DistanceResult   (road distance and drive time to the layout's gate)
 *
 * "How far is it from me?" on the project page. Runs on the server because
 * the route service's key must never reach the browser.
 *
 * - Route + town names: openrouteservice (HeiGIT, Heidelberg; OpenStreetMap
 *   roads). Free key in Vercel as ORS_API_KEY (a Secret). Free plan: 2,000
 *   routes and about 1,000 place look-ups a day - each check uses one of each.
 * - The visitor's position is rounded to about 100 m before it is sent to the
 *   route service and is never stored. We keep only the town and distance
 *   (Firestore `distanceChecks`, no names, numbers or coordinates) for
 *   Admin -> Dashboard "Where visitors check from".
 * - If the route service is down or not set up, it falls back to the
 *   straight-line distance (x1.3 as a road estimate) so the button never
 *   simply fails.
 */

const ORS = process.env.ORS_URL || 'https://api.openrouteservice.org'; // ORS_URL: only to point tests at a mock
const KEY = process.env.ORS_API_KEY?.trim();
const TIMEOUT_MS = 7000;

/* ---------- gentle abuse limit (per server instance) ----------
 * Jio / Airtel / Vi put thousands of phones behind one public IP address, so
 * the limit is per visitor (the vs_vid cookie) with only a loose cap per IP.
 */
const hits = new Map<string, number[]>();
function over(key: string, max: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  if (hits.size > 20000) hits.clear();
  hits.set(key, list);
  return list.length > max;
}
function tooMany(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'anon';
  const vid = request.headers.get('cookie')?.match(/(?:^|;\s*)vs_vid=([a-z0-9-]{8,40})/i)?.[1];
  return over(`ip:${ip}`, 400) || over(`v:${vid ?? ip}`, 20);
}

/* ---------- typed places are looked up once per instance ---------- */
const placeCache = new Map<string, Place | null>();

interface Place {
  lat: number;
  lng: number;
  place: string;
  town: string;
  region: string | null;
  country: string | null;
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;

function straightKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

async function ors(path: string, init?: RequestInit) {
  const res = await fetch(`${ORS}${path}`, {
    ...init,
    headers: { Accept: 'application/json', Authorization: KEY ?? '', ...(init?.headers ?? {}) },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`ORS ${res.status}`);
  return res.json();
}

/** "Kamalapuram, Tamil Nadu" / "T. Nagar, Chennai, Tamil Nadu" / "Dubai, United Arab Emirates" */
function placeFrom(f: any): Place | null {
  const c = f?.geometry?.coordinates;
  const p = f?.properties ?? {};
  if (!Array.isArray(c) || typeof c[0] !== 'number') return null;
  const name: string = p.name || p.locality || p.county || p.region || '';
  if (!name) return null;
  const town: string = p.locality || p.localadmin || p.county || name;
  const country: string | null = p.country || null;
  const region: string | null = p.region || null;
  const parts = [name, town, country === 'India' ? region : country].filter(
    (v, i, a): v is string => !!v && a.findIndex((x) => x && x.toLowerCase() === v.toLowerCase()) === i
  );
  return { lng: c[0], lat: c[1], place: parts.join(', ').slice(0, 120), town: town.slice(0, 80), region, country };
}

async function reverse(lat: number, lng: number): Promise<Place | null> {
  try {
    const q = new URLSearchParams({
      api_key: KEY ?? '',
      'point.lat': String(lat),
      'point.lon': String(lng),
      size: '1',
      layers: 'neighbourhood,locality,localadmin,county',
    });
    const j = await ors(`/geocode/reverse?${q}`);
    return placeFrom(j?.features?.[0]);
  } catch {
    return null;
  }
}

async function search(text: string, near: { lat: number; lng: number }): Promise<Place | null> {
  const key = text.toLowerCase();
  if (placeCache.has(key)) return placeCache.get(key)!;
  const q = new URLSearchParams({
    api_key: KEY ?? '',
    text,
    size: '1',
    'focus.point.lat': String(near.lat),
    'focus.point.lon': String(near.lng),
  });
  const j = await ors(`/geocode/search?${q}`);
  const p = placeFrom(j?.features?.[0]);
  if (placeCache.size > 2000) placeCache.clear();
  placeCache.set(key, p);
  return p;
}

async function road(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  const j = await ors('/v2/directions/driving-car', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      coordinates: [
        [from.lng, from.lat],
        [to.lng, to.lat],
      ],
      // snap to a road within 5 km of the visitor and 1 km of the gate
      radiuses: [5000, 1000],
      instructions: false,
    }),
  });
  const s = j?.routes?.[0]?.summary;
  if (!s || typeof s.distance !== 'number') throw new Error('no route');
  return { km: s.distance / 1000, seconds: typeof s.duration === 'number' ? s.duration : null };
}

/** Local trips at 35 km/h like the location board; longer trips: the route's time + 15% for Indian roads. */
function driveMinutes(km: number, seconds: number | null) {
  if (km <= 40 || seconds == null) return Math.ceil((km / (km <= 40 ? LOCAL_KMH : 50)) * 60);
  return Math.ceil((seconds / 60) * 1.15);
}

const bad = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });

export async function POST(request: Request) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return bad('Invalid request.');
  }

  const layoutId = typeof body?.layoutId === 'string' ? body.layoutId : '';
  const dest = locationByLayoutId(layoutId);
  if (!dest) return bad('Unknown project.', 404);
  const projectId = typeof body?.projectId === 'string' ? body.projectId.slice(0, 80) : null;

  const typed = typeof body?.q === 'string' ? body.q.trim().replace(/\s+/g, ' ') : '';
  const hasGps = Number.isFinite(body?.lat) && Number.isFinite(body?.lng) && Math.abs(body.lat) <= 90 && Math.abs(body.lng) <= 180;
  if (!typed && !hasGps) return bad('Share your location or type a town.');
  if (typed && (typed.length < 2 || typed.length > 80)) return bad('Type a town or area name.');

  if (tooMany(request)) return bad('Too many checks in a short time. Please try again in a few minutes.', 429);

  const to = { lat: dest.lat, lng: dest.lng };
  const method: DistanceResult['method'] = typed ? 'typed' : 'gps';

  // ---------- where from ----------
  let from: { lat: number; lng: number };
  let place: Place | null = null;
  if (typed) {
    // Without a route-service key, use the built-in list of towns and Chennai areas.
    const known = !KEY ? findKnownPlace(typed) : null;
    if (!KEY && !known) return bad('We could not find that place. Try a nearby town, for example Tambaram, Guduvanchery or Kanchipuram.', 404);
    if (known) {
      place = { lat: known.lat, lng: known.lng, place: `${known.name}, ${known.region ?? 'Tamil Nadu'}`, town: known.name, region: known.region ?? 'Tamil Nadu', country: 'India' };
    } else {
      try {
        place = await search(typed, to);
      } catch {
        return bad('We could not look that place up right now. Please try again, or open Google Maps.', 502);
      }
    }
    if (!place) return bad('We could not find that place. Try a nearby town or city.', 404);
    from = { lat: place.lat, lng: place.lng };
  } else {
    from = { lat: round3(body.lat), lng: round3(body.lng) };
    if (KEY) place = await reverse(from.lat, from.lng);
  }

  // ---------- how far ----------
  const crow = straightKm(from, to);
  let km = crow;
  let minutes: number | null = null;
  let mode: DistanceResult['mode'] = 'straight';
  if (crow < 0.4) {
    km = crow;
    minutes = 1;
    mode = 'road';
  } else if (crow <= 2500) {
    try {
      if (!KEY) throw new Error('no key');
      const r = await road(from, to);
      km = r.km;
      minutes = driveMinutes(r.km, r.seconds);
      mode = 'road';
    } catch {
      if (crow < 600) {
        km = crow * 1.3;
        minutes = driveMinutes(km, null);
        mode = 'estimate';
      }
    }
  }

  const result: DistanceResult = {
    km: Math.round(km * 10) / 10,
    minutes,
    mode,
    straightKm: Math.round(crow * 10) / 10,
    place: place?.place ?? 'your location',
    town: place?.town ?? 'your location',
    region: place?.region ?? null,
    country: place?.country ?? null,
    method,
  };

  // ---------- anonymous log for Admin (town + distance only) ----------
  if (isAdminConfigured) {
    try {
      await adminDb()
        .collection(COLLECTIONS.distanceChecks)
        .add({
          layoutId,
          projectId,
          place: result.place,
          town: result.town,
          region: result.region,
          country: result.country,
          km: result.km,
          minutes: result.minutes,
          mode: result.mode,
          method,
          band: distanceBand(result.km),
          createdAt: FieldValue.serverTimestamp(),
        });
    } catch (err) {
      console.error('[distance] log failed', err);
    }
  }

  return NextResponse.json(result);
}

/**
 * GET /api/distance - quick check after adding the key in Vercel:
 * open https://www.vishthawpromoter.com/api/distance in a browser.
 * Measures one fixed route (Tambaram -> Chengalpattu) and says
 * whether the route service answered. Shows no keys or visitor data.
 */
export async function GET(request: Request) {
  if (tooMany(request)) return bad('Too many checks in a short time. Please try again in a few minutes.', 429);
  if (!KEY) {
    return NextResponse.json({
      routeService: 'not set up',
      fix: 'Add ORS_API_KEY in Vercel (Settings -> Environment Variables, type Secret), then redeploy.',
    });
  }
  try {
    const r = await road({ lat: 12.9249, lng: 80.1 }, { lat: 12.6921, lng: 79.9762 });
    const town = await reverse(12.9249, 80.1);
    return NextResponse.json({
      routeService: 'working',
      test: `Tambaram -> Chengalpattu: ${(Math.round(r.km * 10) / 10).toFixed(1)} km by road`,
      placeNames: town ? `working (${town.place})` : 'not answering - towns will show as "your location"',
      savingChecksForAdmin: isAdminConfigured ? 'yes' : 'no (Firebase Admin keys missing)',
    });
  } catch (err) {
    return NextResponse.json(
      {
        routeService: 'key not accepted or service down',
        detail: err instanceof Error ? err.message : 'unknown',
        fix: 'Check that ORS_API_KEY in Vercel is the full key from account.heigit.org (no spaces), then redeploy.',
      },
      { status: 502 }
    );
  }
}
