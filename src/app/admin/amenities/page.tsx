'use client';

import { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { AmenityCard } from '@/components/amenities/AmenityShowcase';
import { AmenityIcon } from '@/components/home/AmenityIcon';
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
  getAmenities,
  createAmenity,
  updateAmenity,
  deleteAmenity,
} from '@/lib/firebase/content';
import type { Amenity } from '@/lib/firebase/types';

type Draft = { title: string; description: string; icon: string; image: string; order: number };
const emptyDraft: Draft = { title: '', description: '', icon: '', image: '', order: 0 };

/** Icons that suit a layout's amenities; any other lucide.dev name can still be typed. */
const ICONS = [
  'Route', 'Droplets', 'Zap', 'Lightbulb', 'ShieldCheck', 'Cctv', 'FileCheck', 'Trees',
  'Waves', 'Fence', 'DoorOpen', 'Car', 'Bus', 'School', 'Hospital', 'Store',
  'Landmark', 'Sun', 'Wifi', 'Recycle', 'Building2', 'Home', 'Baby', 'Dumbbell',
];

export default function AdminAmenitiesPage() {
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setAmenities(await getAmenities());
    } catch {
      setError('Could not load amenities.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) {
      setError('Title is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editingId) await updateAmenity(editingId, draft);
      else await createAmenity(draft as Omit<Amenity, 'id'>);
      setFormOpen(false);
      setNotice(`“${draft.title}” is saved and live on the Amenities page (and on project pages that list it).`);
      await load();
    } catch {
      setError('Could not save. Check you are signed in as an admin.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(a: Amenity) {
    if (!confirm(`Delete "${a.title}"?`)) return;
    try {
      await deleteAmenity(a.id);
      await load();
    } catch {
      setError('Could not delete this amenity.');
    }
  }

  return (
    <>
      <AdminPageHeader
        title="Amenities"
        description="Shown on the Amenities page, the homepage (first six) and on each project that lists them. Changes show on the website as soon as you save."
        action={
          <PrimaryButton
            onClick={() => {
              setEditingId(null);
              setDraft({ ...emptyDraft, order: amenities.length });
              setFormOpen(true);
            }}
          >
            <Plus size={15} /> Add amenity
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
          <a href="/amenities" target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold underline">
            View on website <ExternalLink size={13} />
          </a>
        </p>
      )}

      {formOpen && (
        <AdminCard className="mb-8">
          <form onSubmit={handleSave}>
            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className={labelClass} htmlFor="a-title">Title *</label>
                <input
                  id="a-title"
                  className={fieldClass}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="a-icon">Icon name</label>
                <input
                  id="a-icon"
                  className={fieldClass}
                  placeholder="Droplets"
                  value={draft.icon}
                  onChange={(e) => setDraft({ ...draft, icon: e.target.value })}
                />
                <p className="mt-1.5 text-xs text-charcoal-500">
                  Pick one below, or type any name from lucide.dev/icons.
                </p>
              </div>
              <div>
                <label className={labelClass} htmlFor="a-order">Order</label>
                <input
                  id="a-order"
                  type="number"
                  className={fieldClass}
                  value={draft.order}
                  onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) || 0 })}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Choose an icon">
              {ICONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  aria-pressed={draft.icon === name}
                  onClick={() => setDraft({ ...draft, icon: name })}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                    draft.icon === name ? 'border-gold-500 bg-navy-900 text-gold-300' : 'border-navy-900/15 text-navy-900 hover:bg-navy-900/5'
                  }`}
                >
                  <AmenityIcon name={name} size={18} />
                </button>
              ))}
            </div>

            <div className="mt-5">
              <label className={labelClass} htmlFor="a-desc">Description</label>
              <textarea
                id="a-desc"
                rows={2}
                className={`${fieldClass} resize-y`}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </div>

            <div className="mt-5 max-w-sm">
              <FileUploadField
                label="Photo (optional)"
                folder="projects"
                accept="image/*"
                currentUrl={draft.image || undefined}
                helpText="Without a photo, a matching stock photo is used for roads, water, power, lights, security and documents."
                onUploaded={(r) => setDraft((d) => ({ ...d, image: r.url }))}
                onCleared={() => setDraft((d) => ({ ...d, image: '' }))}
              />
            </div>

            {/* live preview, the same card the website shows */}
            <div className="mt-7 rounded-xl bg-ivory-100 p-5 sm:p-6">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">Preview on the website</p>
              <ul className="max-w-[420px]">
                <AmenityCard
                  item={{
                    id: editingId ?? 'new',
                    title: draft.title || 'Amenity title',
                    description: draft.description,
                    icon: draft.icon,
                    image: draft.image || undefined,
                    fallback: <AmenityIcon name={draft.icon} size={26} strokeWidth={1.6} className="text-gold-300" />,
                  }}
                  index={0}
                />
              </ul>
            </div>

            <div className="mt-6 flex gap-3">
              <PrimaryButton type="submit" busy={saving}>
                {editingId ? 'Save changes' : 'Create amenity'}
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
      ) : amenities.length === 0 ? (
        <EmptyState message="No amenities yet." />
      ) : (
        <div className="space-y-3">
          {amenities.map((a) => (
            <AdminCard key={a.id} className="flex flex-wrap items-center gap-4">
              <div className="min-w-[12rem] flex-1">
                <p className="font-semibold text-navy-900">{a.title}</p>
                {a.description && (
                  <p className="text-xs text-charcoal-500">{a.description}</p>
                )}
                {a.icon && (
                  <span className="mt-1 inline-block rounded bg-navy-900/5 px-2 py-0.5 text-[11px] text-charcoal-700">
                    {a.icon}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <GhostButton
                  onClick={() => {
                    setEditingId(a.id);
                    setDraft({
                      title: a.title ?? '',
                      description: a.description ?? '',
                      icon: a.icon ?? '',
                      image: a.image ?? '',
                      order: a.order ?? 0,
                    });
                    setFormOpen(true);
                  }}
                >
                  <Pencil size={14} /> Edit
                </GhostButton>
                <DangerButton onClick={() => handleDelete(a)}>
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
