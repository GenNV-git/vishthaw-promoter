'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Eye, Timer, Download, UserCheck, FileText, MapPin } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  EmptyState,
  LoadingRow,
} from '@/components/admin/ui';
import {
  getLeads,
  getSessions,
  getEnquiries,
  getDistanceChecks,
  computeOverallStats,
  computeBrochureStats,
  formatDuration,
  type OverallStats,
  type BrochureStats,
} from '@/lib/firebase/adminQueries';
import { getBrochures } from '@/lib/firebase/content';
import type { Brochure, DistanceCheckLog, Enquiry } from '@/lib/firebase/types';
import { formatKm } from '@/lib/distance';

function StatCard({
  Icon,
  label,
  value,
}: {
  Icon: typeof Users;
  label: string;
  value: string | number;
}) {
  return (
    <AdminCard>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded bg-ivory-200">
          <Icon size={18} className="text-brand-600" />
        </span>
        <div>
          <p className="text-xs uppercase tracking-wide text-charcoal-500">{label}</p>
          <p className="font-display text-2xl text-navy-900">{value}</p>
        </div>
      </div>
    </AdminCard>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<OverallStats | null>(null);
  const [perBrochure, setPerBrochure] = useState<BrochureStats[]>([]);
  const [brochures, setBrochures] = useState<Brochure[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checks, setChecks] = useState<DistanceCheckLog[] | null>(null);
  const [checksError, setChecksError] = useState(false);

  // Separate from the rest so the dashboard still loads if this list can't.
  useEffect(() => {
    getDistanceChecks()
      .then(setChecks)
      .catch(() => setChecksError(true));
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [leads, sessions, b, e] = await Promise.all([
          getLeads(),
          getSessions(),
          getBrochures(),
          getEnquiries(),
        ]);
        setStats(computeOverallStats(leads, sessions));
        setPerBrochure(computeBrochureStats(sessions));
        setBrochures(b);
        setEnquiries(e);
      } catch {
        setError(
          'Could not load analytics. Confirm your account has the admin claim and that security rules are deployed.'
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const titleById = new Map(brochures.map((b) => [b.id, b.title]));
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length;

  if (loading) return <LoadingRow />;

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="Brochure engagement and lead activity across the site."
      />

      {error && (
        <p className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {stats && (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard Icon={Users} label="Total leads" value={stats.totalLeads} />
          <StatCard Icon={Eye} label="Brochure views" value={stats.totalSessions} />
          <StatCard Icon={UserCheck} label="Unique viewers" value={stats.uniqueViewers} />
          <StatCard
            Icon={Timer}
            label="Avg. reading time"
            value={formatDuration(stats.averageDurationSeconds)}
          />
          <StatCard Icon={Download} label="Downloads" value={stats.totalDownloads} />
          <StatCard Icon={FileText} label="New enquiries" value={newEnquiries} />
        </div>
      )}

      <DistancePanel checks={checks} failed={checksError} enquiries={enquiries} />

      <h2 className="mb-4 font-display text-lg text-navy-900">Per brochure</h2>

      {perBrochure.length === 0 ? (
        <EmptyState message="No brochure activity recorded yet." />
      ) : (
        <AdminCard className="overflow-x-auto p-0">
          <table className="w-full min-w-[46rem] text-sm">
            <thead>
              <tr className="border-b border-navy-900/10 text-left text-xs uppercase tracking-wide text-charcoal-500">
                <th className="px-5 py-4">Brochure</th>
                <th className="px-5 py-4">Views</th>
                <th className="px-5 py-4">Unique</th>
                <th className="px-5 py-4">Avg. time</th>
                <th className="px-5 py-4">Avg. pages</th>
                <th className="px-5 py-4">Downloads</th>
              </tr>
            </thead>
            <tbody>
              {perBrochure.map((row) => (
                <tr key={row.brochureId} className="border-b border-navy-900/5 last:border-0">
                  <td className="px-5 py-4 font-medium text-navy-900">
                    {titleById.get(row.brochureId) ?? 'Removed brochure'}
                  </td>
                  <td className="px-5 py-4 text-charcoal-700">{row.views}</td>
                  <td className="px-5 py-4 text-charcoal-700">{row.uniqueViewers}</td>
                  <td className="px-5 py-4 text-charcoal-700">
                    {formatDuration(row.averageDurationSeconds)}
                  </td>
                  <td className="px-5 py-4 text-charcoal-700">{row.averagePagesViewed}</td>
                  <td className="px-5 py-4 text-charcoal-700">{row.downloads}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminCard>
      )}

      <p className="mt-6 text-sm text-charcoal-500">
        Reading time counts only while a brochure is actually visible on screen —
        time in a background tab is excluded. See{' '}
        <Link href="/admin/leads" className="text-brand-700 underline">
          Leads
        </Link>{' '}
        for per-person activity.
      </p>
    </>
  );
}

/* ---------- "How far is it from me?" - where visitors check from ---------- */

const BANDS = ['under 10 km', '10-25 km', '25-50 km', '50-150 km', '150-500 km', '500+ km'];

function DistancePanel({
  checks,
  failed,
  enquiries,
}: {
  checks: DistanceCheckLog[] | null;
  failed: boolean;
  enquiries: Enquiry[];
}) {
  const header = (
    <>
      <h2 className="mb-1 font-display text-lg text-navy-900">Where visitors check the distance from</h2>
      <p className="mb-4 text-sm text-charcoal-500">
        From the “How far is it from me?” button on project pages. Towns only: no names, numbers or exact locations.
      </p>
    </>
  );

  if (failed) {
    return (
      <div className="mb-10">
        {header}
        <p className="rounded border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-sm text-charcoal-700">
          This list needs the updated Firestore rules. Publish <code>firestore.rules</code> (Firebase console → Firestore Database →
          Rules → paste → Publish) and reload.
        </p>
      </div>
    );
  }
  if (!checks) return null;

  const since = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const recent = checks.filter((c) => !c.createdAt || c.createdAt.toMillis() >= since);
  const byTown = new Map<string, { label: string; n: number; km: number[] }>();
  for (const c of checks) {
    const key = `${(c.town || c.place).toLowerCase()}|${c.country ?? ''}`;
    const row = byTown.get(key) ?? { label: c.country && c.country !== 'India' ? `${c.town}, ${c.country}` : c.town || c.place, n: 0, km: [] };
    row.n += 1;
    row.km.push(c.km);
    byTown.set(key, row);
  }
  const towns = [...byTown.values()].sort((a, b) => b.n - a.n).slice(0, 10);
  const median = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)] ?? 0;
  const bands = BANDS.map((b) => ({ b, n: checks.filter((c) => c.band === b).length }));
  const maxBand = Math.max(1, ...bands.map((x) => x.n));
  const gps = checks.length ? Math.round((checks.filter((c) => c.method === 'gps').length / checks.length) * 100) : 0;
  const warm = enquiries.filter((e) => e.distanceCheck).length;

  return (
    <div className="mb-10">
      {header}
      {checks.length === 0 ? (
        <EmptyState message="No distance checks yet. They appear here as visitors use the button." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <AdminCard className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-900/10 text-left text-xs uppercase tracking-wide text-charcoal-500">
                  <th className="px-5 py-3">Town</th>
                  <th className="px-5 py-3">Checks</th>
                  <th className="px-5 py-3">Distance</th>
                </tr>
              </thead>
              <tbody>
                {towns.map((t) => (
                  <tr key={t.label} className="border-b border-navy-900/5 last:border-0">
                    <td className="px-5 py-3 font-medium text-navy-900">
                      <MapPin size={13} className="mr-1.5 inline text-brand-600" />
                      {t.label}
                    </td>
                    <td className="px-5 py-3 text-charcoal-700">{t.n}</td>
                    <td className="px-5 py-3 text-charcoal-700">{formatKm(median(t.km))} km</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AdminCard>

          <AdminCard>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="font-display text-2xl text-navy-900">{recent.length}</p>
                <p className="text-[11px] uppercase tracking-wide text-charcoal-500">Checks, 30 days</p>
              </div>
              <div>
                <p className="font-display text-2xl text-navy-900">{gps}%</p>
                <p className="text-[11px] uppercase tracking-wide text-charcoal-500">Shared location</p>
              </div>
              <div>
                <p className="font-display text-2xl text-navy-900">{warm}</p>
                <p className="text-[11px] uppercase tracking-wide text-charcoal-500">Enquiries after a check</p>
              </div>
            </div>
            <ul className="mt-5 space-y-2">
              {bands.map(({ b, n }) => (
                <li key={b} className="grid grid-cols-[88px_1fr_28px] items-center gap-3 text-xs text-charcoal-700">
                  <span>{b}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-ivory-200">
                    <span className="block h-full rounded-full bg-gold-500" style={{ width: `${(n / maxBand) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums">{n}</span>
                </li>
              ))}
            </ul>
          </AdminCard>
        </div>
      )}
    </div>
  );
}
