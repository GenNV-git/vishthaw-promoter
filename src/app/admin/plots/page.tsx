'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Download, ExternalLink, Lock, MousePointerClick } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  PrimaryButton,
  GhostButton,
  EmptyState,
  LoadingRow,
  fieldClass,
  labelClass,
} from '@/components/admin/ui';
import { getProjects, updateProject } from '@/lib/firebase/content';
import { getPlotHolders, savePlotHolders, type PlotHolder, type PlotHolders } from '@/lib/firebase/plotHolders';
import { layoutForProject, plotLabel, statusOf, sqft, type PlotStatus } from '@/lib/layouts';
import type { Project } from '@/lib/firebase/types';
import { PlanChart } from '@/components/plots/PlanChart';

const STYLE: Record<PlotStatus, string> = {
  available: 'border-navy-900/15 bg-[#e9f2fb] text-navy-900',
  reserved: 'border-amber-500 bg-amber-200 text-amber-900',
  sold: 'border-slate-700 bg-slate-600 text-white',
};

/** "sold" is stored in the database; it is shown as "Booked" everywhere. */
const LABEL: Record<PlotStatus, string> = { available: 'Available', reserved: 'Reserved', sold: 'Booked' };
const WHO: Record<Exclude<PlotStatus, 'available'>, string> = { reserved: 'Reserved for', sold: 'Booked by' };

const EMPTY: PlotHolder = { name: '' };
const clean = (h?: PlotHolder): PlotHolder | null => {
  if (!h) return null;
  const name = h.name?.trim() ?? '';
  const phone = h.phone?.trim() ?? '';
  const note = h.note?.trim() ?? '';
  if (!name && !phone && !note) return null;
  return { name, ...(phone ? { phone } : {}), ...(note ? { note } : {}), ...(h.updatedAt ? { updatedAt: h.updatedAt } : {}) };
};
const same = (a?: PlotHolder | null, b?: PlotHolder | null) =>
  (a?.name ?? '') === (b?.name ?? '') && (a?.phone ?? '') === (b?.phone ?? '') && (a?.note ?? '') === (b?.note ?? '');

/**
 * Plot availability for projects that have an interactive 3D layout.
 * Statuses are saved on the project document as `plotStatus` (public, shown
 * on the website). Names / mobiles / notes for reserved and booked plots are
 * saved separately in `plotHolders` (admin only, never shown publicly).
 */
export default function AdminPlotsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, PlotStatus>>({});
  const [holders, setHolders] = useState<PlotHolders>({});
  const [savedHolders, setSavedHolders] = useState<PlotHolders>({});
  const [holdersBlocked, setHoldersBlocked] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const withLayout = useMemo(() => projects.filter((p) => layoutForProject(p)), [projects]);
  const active = withLayout.find((p) => p.id === activeId) ?? null;
  const layout = layoutForProject(active);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getProjects();
      setProjects(all);
      const first = all.find((p) => layoutForProject(p));
      setActiveId((cur) => cur ?? first?.id ?? null);
    } catch {
      setError('Could not load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Reset the working copy whenever the chosen project changes.
  useEffect(() => {
    if (!active || !layout) return;
    const m: Record<string, PlotStatus> = {};
    layout.plots.forEach((p) => (m[String(p.no)] = statusOf(active.plotStatus, p.no, layout)));
    setDraft(m);
    setMessage(null);
  }, [activeId, projects]); // eslint-disable-line react-hooks/exhaustive-deps

  // Names for reserved / booked plots (admin only).
  useEffect(() => {
    if (!activeId) return;
    let live = true;
    setHoldersBlocked(false);
    getPlotHolders(activeId)
      .then((h) => {
        if (!live) return;
        setHolders(h);
        setSavedHolders(h);
      })
      .catch(() => live && setHoldersBlocked(true));
    return () => {
      live = false;
    };
  }, [activeId]);

  const saved = useMemo(() => {
    const m: Record<string, PlotStatus> = {};
    layout?.plots.forEach((p) => (m[String(p.no)] = statusOf(active?.plotStatus, p.no, layout)));
    return m;
  }, [active, layout]);

  /** The holder entries that would be stored right now (only for reserved / booked plots). */
  const toStore = useMemo(() => {
    const out: PlotHolders = {};
    Object.entries(draft).forEach(([no, s]) => {
      if (s === 'available') return;
      const h = clean(holders[no]);
      if (h) out[no] = h;
    });
    return out;
  }, [draft, holders]);

  const statusDirty = Object.keys(draft).some((k) => draft[k] !== saved[k]);
  const holderKeys = Array.from(new Set(Object.keys(toStore).concat(Object.keys(savedHolders))));
  const holdersDirty = !holdersBlocked && holderKeys.some((k) => !same(toStore[k], clean(savedHolders[k])));
  const dirty = statusDirty || holdersDirty;

  const counts = useMemo(() => {
    const c = { available: 0, reserved: 0, sold: 0 };
    Object.values(draft).forEach((s) => (c[s] += 1));
    return c;
  }, [draft]);

  const plotOf = (no: number) => layout?.plots.find((p) => p.no === no);
  const nameOf = (no: number) => { const p = plotOf(no); return p ? plotLabel(p) : String(no); };
  const sel = selected != null ? String(selected) : null;
  const selStatus = sel ? draft[sel] ?? 'available' : null;
  const selHolder = sel ? holders[sel] ?? EMPTY : EMPTY;

  function setStatus(no: number, s: PlotStatus) {
    setMessage(null);
    setDraft((d) => ({ ...d, [String(no)]: s }));
  }
  function editHolder(no: number, patch: Partial<PlotHolder>) {
    setMessage(null);
    setHolders((h) => ({ ...h, [String(no)]: { ...(h[String(no)] ?? EMPTY), ...patch } }));
  }

  async function save() {
    if (!active) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      // Only non-available plots need storing; anything missing counts as available.
      const plotStatus = Object.fromEntries(Object.entries(draft).filter(([, s]) => s !== 'available'));
      if (statusDirty) {
        await updateProject(active.id, { plotStatus });
        setProjects((ps) => ps.map((p) => (p.id === active.id ? { ...p, plotStatus } : p)));
      }
      if (holdersDirty) {
        const now = new Date().toISOString();
        const stamped: PlotHolders = {};
        Object.entries(toStore).forEach(([no, h]) => {
          const before = clean(savedHolders[no]);
          stamped[no] = { ...h, updatedAt: before && same(before, h) ? before.updatedAt ?? now : now };
        });
        try {
          await savePlotHolders(active.id, stamped);
          setSavedHolders(stamped);
          setHolders((cur) => ({ ...cur, ...stamped }));
        } catch {
          setHoldersBlocked(true);
          setError('Statuses saved, but the names could not be saved yet. Publish the updated Firestore rules (see the note on this page), then save again.');
          return;
        }
      }
      setMessage('Saved. The public plot page updates within about a minute.');
    } catch {
      setError('Could not save. Please check you are signed in as admin and try again.');
    } finally {
      setSaving(false);
    }
  }

  function downloadCsv() {
    if (!active) return;
    const rows = [['Plot', 'Status', 'Name', 'Mobile', 'Note', 'Updated']];
    Object.keys(draft)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((no) => {
        const s = draft[String(no)];
        if (s === 'available') return;
        const h = holders[String(no)];
        rows.push([String(no), LABEL[s], h?.name ?? '', h?.phone ?? '', h?.note ?? '', h?.updatedAt?.slice(0, 10) ?? '']);
      });
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.id}-reserved-and-booked-plots.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const seat = (no: number) => {
    const s = draft[String(no)] ?? 'available';
    const plot = plotOf(no);
    const who = s !== 'available' ? clean(holders[String(no)])?.name : undefined;
    return (
      <button
        key={no}
        type="button"
        onClick={() => setSelected(no)}
        title={`Plot ${nameOf(no)} · ${LABEL[s]}${who ? ` · ${who}` : ''}${plot ? ` · ${plot.size} · ≈ ${sqft(plot.areaSqm)} sq ft` : ''}`}
        className={`flex h-12 min-w-0 flex-1 flex-col items-center justify-center rounded border text-sm font-semibold leading-tight transition-transform hover:-translate-y-0.5 ${STYLE[s]} ${
          selected === no ? 'ring-2 ring-gold-500 ring-offset-2' : ''
        }`}
      >
        {nameOf(no)}
        {who && <span className="w-full truncate px-1 text-[10px] font-medium opacity-80">{who}</span>}
      </button>
    );
  };

  const held = Object.keys(draft)
    .map(Number)
    .filter((no) => draft[String(no)] !== 'available')
    .sort((a, b) => a - b);

  return (
    <div>
      <AdminPageHeader
        title="Plot availability"
        description="Click a plot, then mark it Available, Reserved or Booked. For reserved and booked plots you can note who it is for."
        action={
          active ? (
            <Link
              href={`/projects/${active.id}/plots`}
              target="_blank"
              className="inline-flex items-center gap-2 rounded border border-navy-900/20 px-4 py-2.5 text-sm text-navy-900 hover:bg-navy-900/5"
            >
              View public page <ExternalLink size={14} />
            </Link>
          ) : undefined
        }
      />

      {error && <p className="mb-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {holdersBlocked && (
        <p className="mb-4 rounded border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Names can’t be loaded or saved yet: the database rules need a one-time update. In the Firebase console open
          Firestore Database → Rules, paste the contents of <code className="rounded bg-amber-100 px-1">firestore.rules</code>{' '}
          from the project folder and press Publish. Statuses still save normally.
        </p>
      )}

      {loading ? (
        <LoadingRow />
      ) : !active || !layout ? (
        <EmptyState message="None of your projects has a 3D plot layout yet. A project appears here once its surveyed layout is added in src/lib/layouts." />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <AdminCard>
              {withLayout.length > 1 && (
                <div className="mb-5 flex flex-wrap gap-2">
                  {withLayout.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActiveId(p.id);
                        setSelected(null);
                      }}
                      className={`rounded-full border px-4 py-1.5 text-sm ${
                        p.id === active.id ? 'border-navy-900 bg-navy-900 text-white' : 'border-navy-900/20 text-navy-900'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              )}

              {layout.chart ? (
                <div className="mx-auto max-w-[560px]">
                  <div className="mb-2 rounded bg-amber-100 py-1.5 text-center text-[11px] font-semibold tracking-[0.18em] text-amber-900">
                    {layout.chart.top.toUpperCase()}
                  </div>
                  <div className="grid grid-cols-[1fr_40px_1fr] gap-x-2 gap-y-1.5">
                    {Array.from({ length: Math.max(layout.chart.left.length, layout.chart.right.length) }, (_, i) => (
                      <div key={i} className="contents">
                        <div className="flex gap-1.5">{(layout.chart!.left[i] ?? []).map(seat)}</div>
                        <div className="mx-auto w-px border-l border-dashed border-navy-900/25" />
                        <div className="flex gap-1.5">{(layout.chart!.right[i] ?? []).map(seat)}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 rounded bg-navy-900/5 py-1.5 text-center text-[11px] font-semibold tracking-[0.18em] text-navy-900/60">
                    {layout.chart.bottom.toUpperCase()}
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-[720px]">
                  <PlanChart
                    layout={layout}
                    theme="light"
                    status={Object.fromEntries(Object.entries(draft).map(([k, v]) => [Number(k), v]))}
                    selected={selected != null ? [selected] : []}
                    onPick={(no) => setSelected(no)}
                    names={Object.fromEntries(
                      Object.keys(draft)
                        .filter((k) => draft[k] !== 'available')
                        .map((k) => [Number(k), clean(holders[k])?.name])
                    )}
                  />
                  <p className="mt-2 text-center text-xs text-charcoal-500">Drawn to scale from the layout plan. North is at the top.</p>
                </div>
              )}
            </AdminCard>

            <div className="space-y-4">
              <AdminCard>
                <p className="text-sm font-semibold text-navy-900">{active.name}</p>
                <dl className="mt-3 space-y-1.5 text-sm">
                  {(['available', 'reserved', 'sold'] as const).map((s) => (
                    <div key={s} className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-charcoal-700">
                        <span className={`h-3 w-3 rounded-sm border ${STYLE[s]}`} /> {LABEL[s]}
                      </dt>
                      <dd className="font-semibold text-navy-900">{counts[s]}</dd>
                    </div>
                  ))}
                </dl>
              </AdminCard>

              {/* the plot being edited */}
              <AdminCard className="lg:sticky lg:top-6">
                {selected == null || !selStatus ? (
                  <div className="flex items-start gap-3 text-sm text-charcoal-700">
                    <MousePointerClick size={18} className="mt-0.5 shrink-0 text-brand-600" />
                    Click any plot on the chart to change its status or add a name.
                  </div>
                ) : (
                  <>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-display text-xl text-navy-900">Plot {selected != null ? nameOf(selected) : ''}</p>
                      {plotOf(selected) && (
                        <p className="text-xs text-charcoal-500">
                          {plotOf(selected)!.size} · ≈ {sqft(plotOf(selected)!.areaSqm)} sq ft
                        </p>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={`Status of plot ${selected}`}>
                      {(['available', 'reserved', 'sold'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={selStatus === s}
                          onClick={() => setStatus(selected, s)}
                          className={`rounded border px-2 py-2 text-xs font-semibold transition-colors ${
                            selStatus === s ? STYLE[s] + ' ring-2 ring-gold-500/60' : 'border-navy-900/15 text-charcoal-700 hover:bg-navy-900/5'
                          }`}
                        >
                          {LABEL[s]}
                        </button>
                      ))}
                    </div>

                    {selStatus !== 'available' && (
                      <div className="mt-4 space-y-3">
                        <div>
                          <label className={labelClass} htmlFor="holder-name">
                            {WHO[selStatus]}
                          </label>
                          <input
                            id="holder-name"
                            className={fieldClass}
                            value={selHolder.name}
                            maxLength={80}
                            placeholder="Customer name"
                            disabled={holdersBlocked}
                            onChange={(e) => editHolder(selected, { name: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className={labelClass} htmlFor="holder-phone">
                            Mobile (optional)
                          </label>
                          <input
                            id="holder-phone"
                            className={fieldClass}
                            value={selHolder.phone ?? ''}
                            maxLength={20}
                            inputMode="tel"
                            placeholder="+91 98765 43210"
                            disabled={holdersBlocked}
                            onChange={(e) => editHolder(selected, { phone: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className={labelClass} htmlFor="holder-note">
                            Note (optional)
                          </label>
                          <textarea
                            id="holder-note"
                            className={`${fieldClass} resize-y`}
                            rows={2}
                            value={selHolder.note ?? ''}
                            maxLength={300}
                            placeholder="e.g. Advance paid on 12 Nov"
                            disabled={holdersBlocked}
                            onChange={(e) => editHolder(selected, { note: e.target.value })}
                          />
                        </div>
                        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-charcoal-500">
                          <Lock size={12} className="mt-0.5 shrink-0" /> Only admins can see these details. The website only shows the
                          plot as {LABEL[selStatus].toLowerCase()}.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </AdminCard>

              <div className="flex flex-wrap gap-2">
                <PrimaryButton type="button" onClick={save} busy={saving} disabled={!dirty}>
                  Save changes
                </PrimaryButton>
                <GhostButton
                  type="button"
                  onClick={() => {
                    setDraft(saved);
                    setHolders(savedHolders);
                    setMessage(null);
                  }}
                  disabled={!dirty}
                >
                  Discard
                </GhostButton>
              </div>
              {message && <p className="text-sm text-emerald-700">{message}</p>}
              <p className="text-xs leading-relaxed text-charcoal-500">
                Booking requests from the plot page arrive under Enquiries, with the plot numbers in the message.
              </p>
            </div>
          </div>

          {/* everyone holding a plot */}
          <AdminCard>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-navy-900">Reserved and booked plots ({held.length})</p>
              {held.length > 0 && (
                <GhostButton type="button" onClick={downloadCsv}>
                  <Download size={14} /> Download list
                </GhostButton>
              )}
            </div>
            {held.length === 0 ? (
              <p className="mt-3 text-sm text-charcoal-500">No plots are reserved or booked yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-navy-900/10 text-xs text-charcoal-500">
                      <th className="py-2 pr-3 font-medium">Plot</th>
                      <th className="py-2 pr-3 font-medium">Status</th>
                      <th className="py-2 pr-3 font-medium">Name</th>
                      <th className="py-2 pr-3 font-medium">Mobile</th>
                      <th className="py-2 pr-3 font-medium">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {held.map((no) => {
                      const s = draft[String(no)];
                      const h = holders[String(no)];
                      return (
                        <tr
                          key={no}
                          onClick={() => setSelected(no)}
                          className={`cursor-pointer border-b border-navy-900/5 hover:bg-navy-900/[0.03] ${selected === no ? 'bg-gold-500/10' : ''}`}
                        >
                          <td className="py-2.5 pr-3 font-semibold text-navy-900">{nameOf(no)}</td>
                          <td className="py-2.5 pr-3">
                            <span className={`rounded border px-2 py-0.5 text-xs font-semibold ${STYLE[s]}`}>{LABEL[s]}</span>
                          </td>
                          <td className="py-2.5 pr-3 text-charcoal-900">{h?.name || <span className="text-charcoal-500 italic">Add a name</span>}</td>
                          <td className="py-2.5 pr-3 text-charcoal-700">{h?.phone ?? ''}</td>
                          <td className="max-w-[260px] truncate py-2.5 pr-3 text-charcoal-700">{h?.note ?? ''}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>
        </div>
      )}
    </div>
  );
}
