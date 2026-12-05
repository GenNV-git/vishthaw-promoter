'use client';

import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, ExternalLink, ImagePlus, Loader2 } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  PrimaryButton,
  GhostButton,
  DangerButton,
  FileUploadField,
  EmptyState,
  LoadingRow,
  fieldClass,
  labelClass,
} from '@/components/admin/ui';
import {
  getBrochures,
  createBrochure,
  updateBrochure,
  deleteBrochure,
  getProjects,
} from '@/lib/firebase/content';
import { deleteFile, uploadFile } from '@/lib/firebase/storage';
import type { Brochure, Project } from '@/lib/firebase/types';
import { brochuresForSite } from '@/lib/brochures';
import { pdfFirstPage } from '@/lib/pdfCover';
import { BrochureCard } from '@/components/brochures/BrochureCard';
import { BrochureMedia } from '@/components/brochures/BrochureMedia';

type Draft = {
  title: string;
  description: string;
  projectId: string;
  projectName: string;
  category: string;
  coverImage: string;
  coverFromPdf: boolean;
  pdfUrl: string;
  pdfPath: string;
  fileSize: string;
  published: boolean;
  order: number;
};

const emptyDraft: Draft = {
  title: '',
  description: '',
  projectId: '',
  projectName: '',
  category: '',
  coverImage: '',
  coverFromPdf: false,
  pdfUrl: '',
  pdfPath: '',
  fileSize: '',
  published: true,
  order: 0,
};

export default function AdminBrochuresPage() {
  const [brochures, setBrochures] = useState<Brochure[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [coverBusy, setCoverBusy] = useState(false);
  const [coverNote, setCoverNote] = useState<string | null>(null);
  const pdfPicker = useRef<HTMLInputElement>(null);

  // the cards exactly as the website shows them (project name, photo and layout filled in)
  const siteCards = useMemo(() => brochuresForSite(brochures, projects), [brochures, projects]);
  const preview = useMemo(
    () => brochuresForSite([{ ...draft, id: editingId ?? 'preview', title: draft.title || 'Brochure title' } as Brochure], projects)[0],
    [draft, editingId, projects]
  );

  /** Makes the cover picture from page 1 of the PDF (a file on this computer, or the uploaded PDF). */
  async function makeCover(src: File | string) {
    setCoverBusy(true);
    setCoverNote(null);
    try {
      const blob = await pdfFirstPage(src);
      const name = (draft.title || 'brochure').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
      const r = await uploadFile(new File([blob], `${name}-cover.jpg`, { type: 'image/jpeg' }), 'projects');
      setDraft((d) => ({ ...d, coverImage: r.url, coverFromPdf: true }));
      setCoverNote('Cover made from page 1 of the PDF. Save to publish it.');
    } catch {
      if (typeof src === 'string') {
        // the browser may not be allowed to read the stored PDF; use the file on this computer instead
        setCoverNote('Choose the same PDF from this computer to make its cover.');
        pdfPicker.current?.click();
      } else {
        setCoverNote('Could not read that PDF. Upload a cover image instead.');
      }
    } finally {
      setCoverBusy(false);
    }
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      // Admins see unpublished brochures too.
      const [b, p] = await Promise.all([getBrochures(), getProjects()]);
      setBrochures(b);
      setProjects(p);
    } catch {
      setError('Could not load brochures.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startCreate() {
    setEditingId(null);
    setDraft({ ...emptyDraft, order: brochures.length });
    setFormOpen(true);
  }

  function startEdit(b: Brochure) {
    setEditingId(b.id);
    setDraft({
      title: b.title ?? '',
      description: b.description ?? '',
      projectId: b.projectId ?? '',
      projectName: b.projectName ?? '',
      category: b.category ?? '',
      coverImage: b.coverImage ?? '',
      coverFromPdf: b.coverFromPdf ?? false,
      pdfUrl: b.pdfUrl ?? '',
      pdfPath: b.pdfPath ?? '',
      fileSize: b.fileSize ?? '',
      published: b.published ?? true,
      order: b.order ?? 0,
    });
    setFormOpen(true);
  }

  /** Keep projectName in sync so brochure cards can show it without a join. */
  function selectProject(projectId: string) {
    const project = projects.find((p) => p.id === projectId);
    setDraft((d) => ({
      ...d,
      projectId,
      projectName: project?.name ?? '',
      // Inherit the project's category unless one was typed already.
      category: d.category || project?.category || '',
    }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) {
      setError('Brochure title is required.');
      return;
    }
    if (!draft.pdfUrl) {
      setError('Please upload a PDF before saving.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingId) await updateBrochure(editingId, draft);
      else await createBrochure(draft as Omit<Brochure, 'id'>);
      setFormOpen(false);
      setNotice(draft.published ? `“${draft.title}” is saved and live on the Brochures page${draft.projectId ? ' and its project page' : ''}.` : `“${draft.title}” is saved as a draft (not on the website).`);
      await load();
    } catch {
      setError('Could not save. Check you are signed in as an admin.');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(b: Brochure) {
    try {
      await updateBrochure(b.id, { published: !b.published });
      setNotice(b.published ? `“${b.title}” is hidden from the website.` : `“${b.title}” is live on the website.`);
      await load();
    } catch {
      setError('Could not change publish status.');
    }
  }

  async function handleDelete(b: Brochure) {
    if (!confirm(`Delete "${b.title}"? This cannot be undone.`)) return;
    try {
      // Remove the stored PDF too, so Storage doesn't accumulate orphans.
      if (b.pdfPath) await deleteFile(b.pdfPath);
      await deleteBrochure(b.id);
      await load();
    } catch {
      setError('Could not delete this brochure.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Brochures"
        description="Upload a PDF and it appears on the Brochures page (and on its project's page when you link a project) as soon as you save. With no cover image, page 1 of the PDF becomes the cover."
        action={
          <PrimaryButton onClick={startCreate}>
            <Plus size={15} /> Add brochure
          </PrimaryButton>
        }
      />

      {error && (
        <p className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && !error && (
        <p className="mb-5 flex items-center justify-between gap-3 rounded border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <span>{notice}</span>
          <a href="/brochures" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold underline">
            View on website <ExternalLink size={13} />
          </a>
        </p>
      )}

      {formOpen && (
        <AdminCard className="mb-8">
          <form onSubmit={handleSave}>
            <h2 className="mb-5 font-display text-lg text-navy-900">
              {editingId ? 'Edit brochure' : 'New brochure'}
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="b-title">Title *</label>
                <input
                  id="b-title"
                  className={fieldClass}
                  placeholder="Green Paradise Brochure"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="b-project">Linked project</label>
                <select
                  id="b-project"
                  className={fieldClass}
                  value={draft.projectId}
                  onChange={(e) => selectProject(e.target.value)}
                >
                  <option value="">No linked project</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="b-cat">Category</label>
                <input
                  id="b-cat"
                  className={fieldClass}
                  placeholder="Residential, Villas, Commercial…"
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                />
                <p className="mt-1.5 text-xs text-charcoal-500">
                  Categories become filter buttons on the public page automatically.
                </p>
              </div>
              <div>
                <label className={labelClass} htmlFor="b-order">Display order</label>
                <input
                  id="b-order"
                  type="number"
                  className={fieldClass}
                  value={draft.order}
                  onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="mt-5">
              <label className={labelClass} htmlFor="b-desc">Short description</label>
              <textarea
                id="b-desc"
                rows={3}
                className={`${fieldClass} resize-y`}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <FileUploadField
                label="Brochure PDF *"
                folder="brochures"
                accept="application/pdf"
                currentUrl={draft.pdfUrl || undefined}
                helpText={draft.fileSize ? `Current file: ${draft.fileSize}` : 'Max 50 MB'}
                onUploaded={(r) =>
                  setDraft((d) => ({
                    ...d,
                    pdfUrl: r.url,
                    pdfPath: r.path,
                    // File size label is derived, never typed by hand.
                    fileSize: r.sizeLabel,
                  }))
                }
                // no cover photo yet (or the old one came from the previous PDF): use page 1 of this PDF
                onFile={(file) => {
                  if (!draft.coverImage || draft.coverFromPdf) makeCover(file);
                }}
              />
              <div>
                <FileUploadField
                  label="Cover image"
                  folder="projects"
                  accept="image/*"
                  currentUrl={draft.coverImage || undefined}
                  helpText={draft.coverFromPdf ? 'Page 1 of the PDF. Upload a photo to use that instead.' : 'Optional. A wide photo works best.'}
                  onUploaded={(r) => setDraft((d) => ({ ...d, coverImage: r.url, coverFromPdf: false }))}
                  onCleared={() => setDraft((d) => ({ ...d, coverImage: '', coverFromPdf: false }))}
                />
                <button
                  type="button"
                  disabled={coverBusy || (!draft.pdfUrl && !pdfPicker.current)}
                  onClick={() => (draft.pdfUrl ? makeCover(draft.pdfUrl) : pdfPicker.current?.click())}
                  className="mt-3 inline-flex items-center gap-2 rounded border border-gold-600/40 bg-gold-500/10 px-3.5 py-2 text-sm font-medium text-navy-900 hover:bg-gold-500/20 disabled:opacity-50"
                >
                  {coverBusy ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
                  {coverBusy ? 'Making the cover…' : 'Use page 1 of the PDF as cover'}
                </button>
                <input
                  ref={pdfPicker}
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) makeCover(f);
                    e.target.value = '';
                  }}
                />
                {coverNote && <p className="mt-1.5 text-xs text-charcoal-500">{coverNote}</p>}
              </div>
            </div>

            {/* live preview, the same card the website shows */}
            <div className="mt-7 rounded-xl bg-navy-950 p-5 sm:p-6">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">Preview on the website</p>
              <div className="max-w-[380px]">
                <BrochureCard brochure={preview} onView={() => {}} />
              </div>
            </div>

            <label className="mt-6 flex items-center gap-2 text-sm text-charcoal-700">
              <input
                type="checkbox"
                checked={draft.published}
                onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
              />
              Published (visible to the public)
            </label>

            <div className="mt-7 flex gap-3">
              <PrimaryButton type="submit" busy={saving}>
                {editingId ? 'Save changes' : 'Create brochure'}
              </PrimaryButton>
              <GhostButton type="button" onClick={() => setFormOpen(false)}>
                Cancel
              </GhostButton>
            </div>
          </form>
        </AdminCard>
      )}

      {loading ? (
        <LoadingRow />
      ) : brochures.length === 0 ? (
        <EmptyState message="No brochures yet. Add your first one above." />
      ) : (
        <div className="space-y-3">
          {brochures.map((b, i) => (
            <AdminCard key={b.id} className="flex flex-wrap items-center gap-4">
              <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded">
                <BrochureMedia b={siteCards[i]} sizes="128px" zoom={false} />
              </div>
              <div className="min-w-[12rem] flex-1">
                <p className="font-semibold text-navy-900">{b.title}</p>
                <p className="text-xs text-charcoal-500">
                  {[b.projectName, b.category, b.fileSize && `PDF · ${b.fileSize}`]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <span
                  className={`mt-1.5 inline-block rounded px-2 py-0.5 text-[11px] uppercase tracking-wide ${
                    b.published
                      ? 'bg-green-100 text-green-800'
                      : 'bg-navy-900/5 text-charcoal-700'
                  }`}
                >
                  {b.published ? 'Published' : 'Draft'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <GhostButton onClick={() => togglePublished(b)}>
                  {b.published ? <EyeOff size={14} /> : <Eye size={14} />}
                  {b.published ? 'Unpublish' : 'Publish'}
                </GhostButton>
                <GhostButton onClick={() => startEdit(b)}>
                  <Pencil size={14} /> Edit
                </GhostButton>
                {b.published && (
                  <a
                    href={`/brochures#brochure-${b.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-navy-900/20 px-3 py-2 text-sm text-navy-900 hover:bg-navy-900/5"
                  >
                    <ExternalLink size={14} /> View
                  </a>
                )}
                <DangerButton onClick={() => handleDelete(b)}>
                  <Trash2 size={14} />
                </DangerButton>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </>
  );
}
