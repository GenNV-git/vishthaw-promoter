'use client';

import { useEffect, useMemo, useState } from 'react';
import { Globe2, Laptop, MapPin, Search, Smartphone, Tablet, UserCheck } from 'lucide-react';
import { AdminPageHeader, AdminCard, EmptyState, LoadingRow } from '@/components/admin/ui';
import { deleteExpiredVisits, getEnquiries, getExpiredVisits, getVisits } from '@/lib/firebase/adminQueries';
import { RETENTION_DAYS, pageName, placeLine, setTrackingOff, trackingOff } from '@/lib/visits';
import type { Enquiry, VisitLog } from '@/lib/firebase/types';

type Range = '1' | '7' | '30';
const RANGES: { v: Range; label: string }[] = [
  { v: '1', label: 'Today' },
  { v: '7', label: '7 days' },
  { v: '30', label: '30 days' },
];

const DeviceIcon = ({ d }: { d: string }) =>
  d === 'Mobile' ? <Smartphone size={15} /> : d === 'Tablet' ? <Tablet size={15} /> : <Laptop size={15} />;

function when(v: VisitLog) {
  const t = (v.startedAt ?? v.lastSeenAt)?.toDate?.();
  if (!t) return '—';
  return t.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' });
}

function top(list: string[], n = 6) {
  const m = new Map<string, number>();
  list.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

export default function AdminVisitorsPage() {
  const [visits, setVisits] = useState<VisitLog[]>([]);
  const [total, setTotal] = useState(0);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<Range>('7');
  const [q, setQ] = useState('');
  const [off, setOff] = useState(false);

  useEffect(() => {
    setOff(trackingOff());
    getEnquiries()
      .then(setEnquiries)
      .catch(() => {});
    // tidy up visits older than 30 days
    getExpiredVisits()
      .then((old) => deleteExpiredVisits(old))
      .catch(() => {});
  }, []);

  // load only the period being looked at
  useEffect(() => {
    let live = true;
    setLoading(true);
    const since = new Date();
    if (range === '1') since.setHours(0, 0, 0, 0);
    else since.setTime(Date.now() - Number(range) * 86400_000);
    getVisits(since)
      .then(({ visits: v, total: t }) => {
        if (!live) return;
        setVisits(v);
        setTotal(t);
        setError(null);
      })
      .catch(() => {
        if (live)
          setError(
            'Could not load visitors. Publish the updated firestore.rules (Firebase console → Firestore Database → Rules → paste → Publish) and reload.'
          );
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [range]);

  // visitors who later sent an enquiry (matched by the anonymous visitor id)
  const enquired = useMemo(() => {
    const m = new Map<string, string>();
    enquiries.forEach((e) => e.visitor?.vid && m.set(e.visitor.vid, e.name));
    return m;
  }, [enquiries]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return visits.filter((v) => {
      if (!term) return true;
      return [v.city, v.region, v.country, v.postalCode, v.ip, v.source?.label, v.device].some((x) => x?.toLowerCase().includes(term));
    });
  }, [visits, q]);
  const partial = total > visits.length;

  const unique = new Set(shown.map((v) => v.vid)).size;
  const mobile = shown.length ? Math.round((shown.filter((v) => v.device === 'Mobile').length / shown.length) * 100) : 0;
  const cities = top(shown.map((v) => placeLine({ city: v.city, region: v.region, country: v.country })));
  const sources = top(shown.map((v) => v.source?.label ?? 'Unknown'));

  return (
    <>
      <AdminPageHeader
        title="Visitors"
        description={`Every visit to the website: IP address, approximate location, device, how they found you and what they looked at. Kept for ${RETENTION_DAYS} days, then deleted automatically.`}
        action={
          <button
            type="button"
            onClick={() => {
              setTrackingOff(!off);
              setOff(!off);
            }}
            title="Use this on your own phone and laptop so your visits don't appear here."
            className={`rounded-full px-4 py-2 text-sm font-semibold ${off ? 'bg-green-100 text-green-800' : 'border border-navy-900/20 text-navy-900'}`}
          >
            {off ? '✓ Your visits from this device are not recorded' : "Don't record my visits on this device"}
          </button>
        }
      />

      {error && <p className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {RANGES.map((r) => (
          <button
            key={r.v}
            onClick={() => setRange(r.v)}
            className={`rounded-full px-4 py-1.5 text-sm ${range === r.v ? 'bg-navy-900 text-ivory-100' : 'border border-navy-900/20 text-charcoal-700'}`}
          >
            {r.label}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 rounded-full border border-navy-900/15 bg-white px-3.5 py-1.5 text-sm">
          <Search size={14} className="text-charcoal-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, PIN, IP or source" className="w-44 bg-transparent focus:outline-none" />
        </label>
      </div>

      {loading ? (
        <LoadingRow />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminCard>
              <p className="text-xs uppercase tracking-wide text-charcoal-500">Visits</p>
              <p className="font-display text-2xl text-navy-900">{(q ? shown.length : total).toLocaleString('en-IN')}</p>
              {partial && !q && <p className="mt-0.5 text-[11px] text-charcoal-500">Details below: latest {visits.length.toLocaleString('en-IN')}</p>}
            </AdminCard>
            <AdminCard>
              <p className="text-xs uppercase tracking-wide text-charcoal-500">Different visitors</p>
              <p className="font-display text-2xl text-navy-900">{unique}</p>
            </AdminCard>
            <AdminCard>
              <p className="text-xs uppercase tracking-wide text-charcoal-500">On a phone</p>
              <p className="font-display text-2xl text-navy-900">{mobile}%</p>
            </AdminCard>
            <AdminCard>
              <p className="text-xs uppercase tracking-wide text-charcoal-500">Visitors who enquired</p>
              <p className="font-display text-2xl text-navy-900">{new Set(shown.filter((v) => enquired.has(v.vid)).map((v) => v.vid)).size}</p>
            </AdminCard>
          </div>

          {shown.length === 0 ? (
            <EmptyState message="No visits in this period yet." />
          ) : (
            <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
              <div className="space-y-3">
                {shown.map((v) => (
                  <AdminCard key={v.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                      <p className="flex items-center gap-1.5 font-semibold text-navy-900">
                        <MapPin size={15} className="text-brand-600" />
                        {placeLine(v)}
                      </p>
                      <p className="text-xs text-charcoal-500">{when(v)}</p>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-charcoal-700">
                      <span className="inline-flex items-center gap-1.5">
                        <DeviceIcon d={v.device} />
                        {[v.device, v.os, v.browser].filter(Boolean).join(' · ')}
                      </span>
                      <span>
                        From <strong className="font-semibold text-navy-900">{v.source?.label ?? 'Unknown'}</strong>
                        {v.source?.campaign ? ` (${v.source.campaign})` : ''}
                      </span>
                      <span>{v.visitNumber > 1 ? `Returning · visit ${v.visitNumber}` : 'First visit'}</span>
                      {v.ip && <span className="font-mono text-[12px] text-charcoal-500">IP {v.ip}</span>}
                      {enquired.has(v.vid) && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[12px] font-semibold text-green-800">
                          <UserCheck size={12} /> Enquired: {enquired.get(v.vid)}
                        </span>
                      )}
                    </div>
                    {v.pages?.length > 0 && (
                      <p className="mt-2 text-[12.5px] leading-relaxed text-charcoal-500">
                        {v.pageCount} page{v.pageCount === 1 ? '' : 's'}:{' '}
                        {v.pages
                          .slice(0, 12)
                          .map((p) => pageName(p.path))
                          .join(' → ')}
                        {v.pages.length > 12 ? ' …' : ''}
                      </p>
                    )}
                  </AdminCard>
                ))}
              </div>

              <div className="space-y-4">
                <AdminCard className="p-5">
                  <h2 className="font-display text-lg text-navy-900">Top places</h2>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {cities.map(([c, n]) => (
                      <li key={c} className="flex justify-between gap-3 text-charcoal-700">
                        <span className="min-w-0 truncate">{c}</span>
                        <span className="tabular-nums">{n}</span>
                      </li>
                    ))}
                  </ul>
                </AdminCard>
                <AdminCard className="p-5">
                  <h2 className="font-display text-lg text-navy-900">How they found you</h2>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {sources.map(([s, n]) => (
                      <li key={s} className="flex justify-between gap-3 text-charcoal-700">
                        <span className="min-w-0 truncate">{s}</span>
                        <span className="tabular-nums">{n}</span>
                      </li>
                    ))}
                  </ul>
                </AdminCard>
                <AdminCard className="p-5 text-[13px] leading-relaxed text-charcoal-700">
                  <p className="flex items-center gap-1.5 font-semibold text-navy-900">
                    <Globe2 size={15} className="text-brand-600" /> About the locations
                  </p>
                  <p className="mt-2">
                    Places come from the visitor&apos;s IP address, so they are approximate. Home Wi-Fi is usually the right city; mobile
                    data (Jio, Airtel, Vi) often shows a bigger city far away; a VPN shows somewhere else entirely.
                  </p>
                </AdminCard>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
