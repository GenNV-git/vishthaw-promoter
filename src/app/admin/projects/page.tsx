'use client';

import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Star, ExternalLink, Box } from 'lucide-react';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { ProjectVisual } from '@/components/projects/ProjectVisual';
import { layoutForProject } from '@/lib/layouts';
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
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  getAmenities,
} from '@/lib/firebase/content';
import type { Amenity, Project, ProjectStatus } from '@/lib/firebase/types';

type Draft = {
  name: string;
  location: string;
  category: string;
  description: string;
  status: ProjectStatus;
  coverImage: string;
  galleryImages: string[];
  amenities: string[];
  featured: boolean;
  order: number;
};

const emptyDraft: Draft = {
  name: '',
  location: '',
  category: '',
  description: '',
  status: 'ongoing',
  coverImage: '',
  galleryImages: [],
  amenities: [],
  featured: false,
  order: 0,
};

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; href: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, a] = await Promise.all([getProjects(), getAmenities()]);
      setProjects(p);
      setAmenities(a);
    } catch {
      setError('Could not load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startCreate() {
    setEditingId(null);
    setDraft({ ...emptyDraft, order: projects.length });
    setFormOpen(true);
  }

  function startEdit(p: Project) {
    setEditingId(p.id);
    setDraft({
      name: p.name ?? '',
      location: p.location ?? '',
      category: p.category ?? '',
      description: p.description ?? '',
      status: p.status ?? 'ongoing',
      coverImage: p.coverImage ?? '',
      galleryImages: p.galleryImages ?? [],
      amenities: p.amenities ?? [],
      featured: p.featured ?? false,
      order: p.order ?? 0,
    });
    setFormOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('Project name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let id = editingId;
      if (editingId) await updateProject(editingId, draft);
      else id = (await createProject(draft as Omit<Project, 'id'>)).id;
      setFormOpen(false);
      setNotice({ text: `“${draft.name}” is saved and live on the website.`, href: `/projects/${id}` });
      await load();
    } catch {
      setError('Could not save. Check you are signed in as an admin.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(p: Project) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await deleteProject(p.id);
      await load();
    } catch {
      setError('Could not delete this project.');
    }
  }

  function toggleAmenity(id: string) {
    setDraft((d) => ({
      ...d,
      amenities: d.amenities.includes(id)
        ? d.amenities.filter((a) => a !== id)
        : [...d.amenities, id],
    }));
  }

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Everything shown on the public Projects page."
        action={
          <PrimaryButton onClick={startCreate}>
            <Plus size={15} /> Add project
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
          <span>{notice.text}</span>
          <a href={notice.href} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold underline">
            View on website <ExternalLink size={13} />
          </a>
        </p>
      )}

      {formOpen && (
        <AdminCard className="mb-8">
          <form onSubmit={handleSave}>
            <h2 className="mb-5 font-display text-lg text-navy-900">
              {editingId ? 'Edit project' : 'New project'}
            </h2>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="p-name">Name *</label>
                <input
                  id="p-name"
                  className={fieldClass}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="p-loc">Location</label>
                <input
                  id="p-loc"
                  className={fieldClass}
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="p-cat">Category</label>
                <input
                  id="p-cat"
                  className={fieldClass}
                  placeholder="Residential, Villas, Commercial…"
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="p-status">Status</label>
                <select
                  id="p-status"
                  className={fieldClass}
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({ ...draft, status: e.target.value as ProjectStatus })
                  }
                >
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label className={labelClass} htmlFor="p-desc">Description</label>
              <textarea
                id="p-desc"
                rows={4}
                className={`${fieldClass} resize-y`}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <FileUploadField
                label="Cover image"
                folder="projects"
                accept="image/*"
                currentUrl={draft.coverImage || undefined}
                onUploaded={(r) => setDraft((d) => ({ ...d, coverImage: r.url }))}
                onCleared={() => setDraft((d) => ({ ...d, coverImage: '' }))}
              />
              <FileUploadField
                label="Add gallery image"
                folder="projects"
                accept="image/*"
                helpText={`${draft.galleryImages.length} image(s) added`}
                onUploaded={(r) =>
                  setDraft((d) => ({ ...d, galleryImages: [...d.galleryImages, r.url] }))
                }
              />
            </div>

            {draft.galleryImages.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-3">
                {draft.galleryImages.map((url) => (
                  <div key={url} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt=""
                      className="h-16 w-24 rounded border border-navy-900/10 object-cover"
                    />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          galleryImages: d.galleryImages.filter((g) => g !== url),
                        }))
                      }
                      className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow"
                    >
                      <Trash2 size={12} className="text-red-600" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {amenities.length > 0 && (
              <div className="mt-6">
                <span className={labelClass}>Amenities for this project</span>
                <div className="flex flex-wrap gap-2">
                  {amenities.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAmenity(a.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs ${
                        draft.amenities.includes(a.id)
                          ? 'border-gold-500 bg-gold-500/15 text-brand-700'
                          : 'border-navy-900/20 text-charcoal-700'
                      }`}
                    >
                      {a.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-end gap-6">
              <div>
                <label className={labelClass} htmlFor="p-order">Display order</label>
                <input
                  id="p-order"
                  type="number"
                  className={`${fieldClass} w-28`}
                  value={draft.order}
                  onChange={(e) =>
                    setDraft({ ...draft, order: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <label className="flex items-center gap-2 pb-2.5 text-sm text-charcoal-700">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => setDraft({ ...draft, featured: e.target.checked })}
                />
                Featured on homepage
              </label>
            </div>

            {/* live preview, the same card the website shows */}
            <div className="mt-7 rounded-xl bg-sand-100 p-5 sm:p-6">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">Preview on the website</p>
              <div className="pointer-events-none max-w-[340px]" aria-hidden>
                <ProjectCard project={{ ...draft, id: editingId ?? 'new', name: draft.name || 'Project name' }} />
              </div>
            </div>

            <div className="mt-7 flex gap-3">
              <PrimaryButton type="submit" busy={saving}>
                {editingId ? 'Save changes' : 'Create project'}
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
      ) : projects.length === 0 ? (
        <EmptyState message="No projects yet. Add your first one above." />
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <AdminCard key={p.id} className="flex flex-wrap items-center gap-4">
              <ProjectVisual src={p.coverImage} name={p.name} projectId={p.id} sizes="128px" className="h-20 w-32 shrink-0 rounded [&_p]:hidden" />
              <div className="min-w-[12rem] flex-1">
                <p className="flex items-center gap-2 font-semibold text-navy-900">
                  {p.name}
                  {p.featured && <Star size={14} className="text-gold-500" />}
                </p>
                <p className="text-xs text-charcoal-500">
                  {[p.location, p.category].filter(Boolean).join(' · ')}
                </p>
                <span className="mt-1.5 inline-block rounded bg-navy-900/5 px-2 py-0.5 text-[11px] uppercase tracking-wide text-charcoal-700">
                  {p.status}
                </span>
                {layoutForProject(p) && (
                  <span className="ml-1.5 mt-1.5 inline-flex items-center gap-1 rounded bg-gold-500/15 px-2 py-0.5 text-[11px] font-medium text-gold-800">
                    <Box size={11} /> 3D plot picker
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <GhostButton onClick={() => startEdit(p)}>
                  <Pencil size={14} /> Edit
                </GhostButton>
                <a
                  href={`/projects/${p.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded border border-navy-900/20 px-3 py-2 text-sm text-navy-900 hover:bg-navy-900/5"
                >
                  <ExternalLink size={14} /> View
                </a>
                <DangerButton onClick={() => handleDelete(p)}>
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
