'use client';

import { useEffect, useMemo, useState } from 'react';
import { Globe2, MapPin, Trash2 } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  DangerButton,
  EmptyState,
  LoadingRow,
} from '@/components/admin/ui';
import {
  getEnquiries,
  setEnquiryStatus,
  deleteEnquiry,
  formatDate,
} from '@/lib/firebase/adminQueries';
import { getProjects } from '@/lib/firebase/content';
import { formatIndianMobile } from '@/lib/utils/phone';
import { formatKm, formatMinutes } from '@/lib/distance';
import { placeLine } from '@/lib/visits';
import type { Enquiry, EnquiryStatus, Project } from '@/lib/firebase/types';

const STATUSES: EnquiryStatus[] = ['new', 'contacted', 'closed'];

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: 'bg-gold-500/20 text-brand-700',
  contacted: 'bg-blue-100 text-blue-800',
  closed: 'bg-navy-900/5 text-charcoal-700',
};

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<EnquiryStatus | 'all'>('all');
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [e, p] = await Promise.all([getEnquiries(), getProjects()]);
      setEnquiries(e);
      setProjects(p);
    } catch {
      setError('Could not load enquiries. Confirm your account has admin access.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const projectName = useMemo(
    () => new Map(projects.map((p) => [p.id, p.name])),
    [projects]
  );

  const filtered = useMemo(
    () => (filter === 'all' ? enquiries : enquiries.filter((e) => e.status === filter)),
    [enquiries, filter]
  );

  async function changeStatus(id: string, status: EnquiryStatus) {
    // Optimistic update — the table shouldn't flicker on a one-field change.
    setEnquiries((list) => list.map((e) => (e.id === id ? { ...e, status } : e)));
    try {
      await setEnquiryStatus(id, status);
    } catch {
      setError('Could not update status.');
      await load();
    }
  }

  async function handleDelete(e: Enquiry) {
    if (!confirm(`Delete the enquiry from ${e.name}?`)) return;
    try {
      await deleteEnquiry(e.id);
      await load();
    } catch {
      setError('Could not delete this enquiry.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Enquiries"
        description="Submissions from the contact and enquiry forms. A gold “Coming from” line means the visitor checked their distance to the layout first."
      />

      {error && (
        <p className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {(['all', ...STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-sm capitalize ${
              filter === s
                ? 'bg-navy-900 text-ivory-100'
                : 'border border-navy-900/20 text-charcoal-700'
            }`}
          >
            {s}
            {s !== 'all' && (
              <span className="ml-1.5 text-xs opacity-70">
                {enquiries.filter((e) => e.status === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingRow />
      ) : filtered.length === 0 ? (
        <EmptyState
          message={enquiries.length === 0 ? 'No enquiries yet.' : 'No enquiries with this status.'}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((e) => (
            <AdminCard key={e.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-[14rem] flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-semibold text-navy-900">{e.name}</p>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] uppercase tracking-wide ${STATUS_STYLE[e.status]}`}
                    >
                      {e.status}
                    </span>
                    <span className="text-xs text-charcoal-500">
                      via {e.source} · {formatDate(e.createdAt as any)}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-4 text-sm">
                    <a
                      href={`tel:${e.mobileNumber}`}
                      className="text-brand-700 hover:underline"
                    >
                      {formatIndianMobile(e.mobileNumber)}
                    </a>
                    {e.email && (
                      <a href={`mailto:${e.email}`} className="text-brand-700 hover:underline">
                        {e.email}
                      </a>
                    )}
                    {e.projectId && (
                      <span className="text-charcoal-700">
                        Interested in: {projectName.get(e.projectId) ?? 'Removed project'}
                      </span>
                    )}
                  </div>

                  {e.visitor && (
                    <div className="mt-2.5 rounded-lg border border-navy-900/10 bg-ivory-200/60 px-3 py-2 text-[13px] leading-relaxed text-charcoal-700">
                      <p className="flex flex-wrap items-center gap-x-1.5 text-navy-900">
                        <Globe2 size={13} className="text-brand-700" />
                        <strong className="font-semibold">{placeLine(e.visitor)}</strong>
                        <span className="text-charcoal-500">(approx., from IP{e.visitor.ip ? ` ${e.visitor.ip}` : ''})</span>
                      </p>
                      <p>
                        {[e.visitor.device, e.visitor.os, e.visitor.browser].filter(Boolean).join(' · ')} · came from{' '}
                        <strong className="font-semibold text-navy-900">{e.visitor.source}</strong> ·{' '}
                        {e.visitor.visitNumber > 1 ? `returning visitor, visit ${e.visitor.visitNumber}` : 'first visit'}
                      </p>
                      {e.visitor.pages.length > 0 && <p className="text-charcoal-500">Viewed: {e.visitor.pages.join(' → ')}</p>}
                    </div>
                  )}

                  {e.distanceCheck && (
                    <p className="mt-2.5 inline-flex flex-wrap items-center gap-x-1.5 rounded-full bg-gold-500/15 px-3 py-1 text-[13px] text-navy-900">
                      <MapPin size={13} className="text-brand-700" />
                      Coming from <strong className="font-semibold">{e.distanceCheck.place}</strong>
                      <span className="text-charcoal-700">
                        · {e.distanceCheck.mode === 'straight' ? '≈' : ''}
                        {formatKm(e.distanceCheck.km)} km
                        {e.distanceCheck.minutes ? ` · ${formatMinutes(e.distanceCheck.minutes)} drive` : ''}
                        {' · '}
                        {e.distanceCheck.method === 'gps' ? 'shared location' : 'typed town'}
                      </span>
                    </p>
                  )}

                  {e.message && (
                    <p className="mt-3 whitespace-pre-line rounded bg-ivory-200 px-4 py-3 text-sm text-charcoal-700">
                      {e.message}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Change status"
                    value={e.status}
                    onChange={(ev) => changeStatus(e.id, ev.target.value as EnquiryStatus)}
                    className="rounded border border-navy-900/15 bg-white px-3 py-2 text-sm capitalize"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <DangerButton onClick={() => handleDelete(e)}>
                    <Trash2 size={14} />
                  </DangerButton>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </>
  );
}
