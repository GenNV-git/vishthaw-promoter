/* ------------------------------------------------------------------
   DISTANCE - shared helpers for "How far is it from me?".

   The visitor's result is remembered in their own browser (localStorage,
   30 days) so that any enquiry they send afterwards tells the sales team
   where they are coming from. Only the town and the distance are kept,
   never the exact location.
   ------------------------------------------------------------------ */

import type { DistanceCheck } from '@/lib/firebase/types';

/** What /api/distance returns. */
export interface DistanceResult {
  /** road km ('road'), estimated road km ('estimate') or straight-line km ('straight') */
  km: number;
  /** drive time in minutes; null when there is no road route (e.g. abroad) */
  minutes: number | null;
  mode: 'road' | 'estimate' | 'straight';
  straightKm: number;
  /** "Kamalapuram, Tamil Nadu" - what we show and store */
  place: string;
  town: string;
  region?: string | null;
  country?: string | null;
  method: 'gps' | 'typed';
}

/** Drive times: 35 km/h average for local trips (same rule as the location board). */
export const LOCAL_KMH = 35;

export function formatKm(km: number): string {
  if (km < 10) return km.toFixed(1);
  if (km < 100) return km.toFixed(1).replace(/\.0$/, '');
  return Math.round(km).toLocaleString('en-IN');
}

export function formatMinutes(min: number | null | undefined): string {
  if (min == null) return '';
  if (min < 60) return `${Math.max(1, Math.round(min))} min`;
  const h = Math.floor(min / 60);
  const m = Math.round((min - h * 60) / 5) * 5;
  return m === 0 || m === 60 ? `${m === 60 ? h + 1 : h} h` : `${h} h ${m} min`;
}

/** Coarse bands for Google Analytics (it never gets a place). */
export function distanceBand(km: number): string {
  if (km < 10) return 'under 10 km';
  if (km < 25) return '10-25 km';
  if (km < 50) return '25-50 km';
  if (km < 150) return '50-150 km';
  if (km < 500) return '150-500 km';
  return '500+ km';
}

/** One line for enquiries and the team: "from Kamalapuram, Tamil Nadu: 6.2 km by road, about 11 min". */
export function describeDistance(d: Pick<DistanceResult, 'place' | 'km' | 'minutes' | 'mode'>): string {
  const km = formatKm(d.km);
  if (d.mode === 'straight') return `from ${d.place}: about ${km} km away (straight line)`;
  const road = d.mode === 'estimate' ? `about ${km} km by road (estimate)` : `${km} km by road`;
  return `from ${d.place}: ${road}${d.minutes ? `, about ${formatMinutes(d.minutes)} by car` : ''}`;
}

const KEY = 'vsDistance';
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export function saveDistance(r: DistanceResult, layoutId: string) {
  const d: DistanceCheck = {
    place: r.place,
    town: r.town,
    country: r.country ?? null,
    km: Math.round(r.km * 10) / 10,
    minutes: r.minutes ?? null,
    mode: r.mode,
    method: r.method,
    layoutId,
    checkedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* storage blocked - the enquiry simply won't carry it */
  }
}

/** The visitor's last check (30 days), cleaned so Firestore accepts it. */
export function readDistance(): DistanceCheck | null {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(KEY) : null;
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<DistanceCheck>;
    if (!d || typeof d.place !== 'string' || typeof d.km !== 'number' || !d.checkedAt) return null;
    if (Date.now() - Date.parse(d.checkedAt) > MAX_AGE_MS) return null;
    const mode = d.mode === 'road' || d.mode === 'estimate' || d.mode === 'straight' ? d.mode : 'road';
    return {
      place: d.place.slice(0, 120),
      town: (d.town ?? d.place).slice(0, 80),
      country: typeof d.country === 'string' ? d.country.slice(0, 60) : null,
      km: Math.round(d.km * 10) / 10,
      minutes: typeof d.minutes === 'number' ? Math.round(d.minutes) : null,
      mode,
      method: d.method === 'typed' ? 'typed' : 'gps',
      layoutId: typeof d.layoutId === 'string' ? d.layoutId.slice(0, 60) : 'unknown',
      checkedAt: d.checkedAt,
    };
  } catch {
    return null;
  }
}
