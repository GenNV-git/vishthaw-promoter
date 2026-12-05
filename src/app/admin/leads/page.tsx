'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, Download, Trash2 } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  GhostButton,
  DangerButton,
  EmptyState,
  LoadingRow,
  fieldClass,
} from '@/components/admin/ui';
import {
  getLeads,
  getSessions,
  deleteLeadAndActivity,
  formatDuration,
  formatDate,
} from '@/lib/firebase/adminQueries';
import { getBrochures } from '@/lib/firebase/content';
import { formatIndianMobile } from '@/lib/utils/phone';
import type { Brochure, BrochureSession, Lead } from '@/lib/firebase/types';

interface LeadRow {
  lead: Lead;
  sessions: number;
  brochuresViewed: string[];
  totalSeconds: number;
  lastBrochure?: string;
}

export default function AdminLeadsPage() {
  const [rows, setRows] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const [leads, sessions, brochures] = await Promise.all([
        getLeads(),
        getSessions(),
        getBrochures(),
      ]);
      setRows(buildRows(leads, sessions, brochures));
    } catch {
      setError('Could not load leads. Confirm your account has admin access.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.lead.mobileNumber?.toLowerCase().includes(q));
  }, [rows, search]);

  function exportCsv() {
    const header = [
      'Mobile',
      'Registered',
      'Sessions',
      'Brochures viewed',
      'Total active time (s)',
      'Last brochure',
      'Last activity',
    ];
    const body = filtered.map((r) => [
      r.lead.mobileNumber,
      formatDate(r.lead.createdAt as any),
      String(r.sessions),
      r.brochuresViewed.join(' | '),
      String(r.totalSeconds),
      r.lastBrochure ?? '',
      formatDate(r.lead.lastActiveAt as any),
    ]);

    // Quote every field so commas inside names can't break the columns.
    const csv = [header, ...body]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `vishthaw-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleDelete(row: LeadRow) {
    if (
      !confirm(
        `Delete ${formatIndianMobile(row.lead.mobileNumber)} and all their brochure activity? This cannot be undone.`
      )
    )
      return;
    try {
      await deleteLeadAndActivity(row.lead.id);
      await load();
    } catch {
      setError('Could not delete this lead.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Leads"
        description="Everyone who has entered their mobile number to view a brochure."
        action={
          rows.length > 0 ? (
            <GhostButton onClick={exportCsv}>
              <Download size={14} /> Export CSV
            </GhostButton>
          ) : undefined
        }
      />

      {error && (
        <p className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="relative mb-5 max-w-xs">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-500"
        />
        <input
          className={`${fieldClass} pl-9`}
          placeholder="Search by mobile number…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingRow />
      ) : filtered.length === 0 ? (
        <EmptyState
          message={rows.length === 0 ? 'No leads captured yet.' : 'No leads match your search.'}
        />
      ) : (
        <AdminCard className="overflow-x-auto p-0">
          <table className="w-full min-w-[52rem] text-sm">
            <thead>
              <tr className="border-b border-navy-900/10 text-left text-xs uppercase tracking-wide text-charcoal-500">
                <th className="px-5 py-4">Mobile</th>
                <th className="px-5 py-4">Registered</th>
                <th className="px-5 py-4">Sessions</th>
                <th className="px-5 py-4">Brochures</th>
                <th className="px-5 py-4">Active time</th>
                <th className="px-5 py-4">Last activity</th>
                <th className="px-5 py-4" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.lead.id} className="border-b border-navy-900/5 last:border-0">
                  <td className="px-5 py-4 font-medium text-navy-900">
                    {formatIndianMobile(r.lead.mobileNumber)}
                  </td>
                  <td className="px-5 py-4 text-charcoal-700">
                    {formatDate(r.lead.createdAt as any)}
                  </td>
                  <td className="px-5 py-4 text-charcoal-700">{r.sessions}</td>
                  <td className="px-5 py-4 text-charcoal-700">
                    {r.brochuresViewed.length > 0 ? (
                      <span title={r.brochuresViewed.join(', ')}>
                        {r.brochuresViewed.length}
                        {r.lastBrochure && (
                          <span className="ml-1.5 text-xs text-charcoal-500">
                            (last: {r.lastBrochure})
                          </span>
                        )}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-5 py-4 text-charcoal-700">
                    {formatDuration(r.totalSeconds)}
                  </td>
                  <td className="px-5 py-4 text-charcoal-700">
                    {formatDate(r.lead.lastActiveAt as any)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <DangerButton onClick={() => handleDelete(r)}>
                      <Trash2 size={14} />
                    </DangerButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminCard>
      )}
    </>
  );
}

/** Joins sessions onto leads in memory — one read each, no N+1 queries. */
function buildRows(
  leads: Lead[],
  sessions: BrochureSession[],
  brochures: Brochure[]
): LeadRow[] {
  const titleById = new Map(brochures.map((b) => [b.id, b.title]));
  const byLead = new Map<string, BrochureSession[]>();

  sessions.forEach((s) => {
    const list = byLead.get(s.leadId) ?? [];
    list.push(s);
    byLead.set(s.leadId, list);
  });

  return leads.map((lead) => {
    const list = byLead.get(lead.id) ?? [];
    const uniqueIds = Array.from(new Set(list.map((s) => s.brochureId)));
    return {
      lead,
      sessions: list.length,
      brochuresViewed: uniqueIds.map((id) => titleById.get(id) ?? 'Removed brochure'),
      totalSeconds: list.reduce((sum, s) => sum + (s.durationSeconds ?? 0), 0),
      // Sessions arrive newest-first from the query.
      lastBrochure: list[0] ? titleById.get(list[0].brochureId) : undefined,
    };
  });
}
