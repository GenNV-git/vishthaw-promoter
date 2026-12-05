'use client';

import { useEffect, useState } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { refreshPublicSite } from '@/lib/firebase/refresh';
import { Plus, Trash2, Check } from 'lucide-react';
import {
  AdminPageHeader,
  AdminCard,
  PrimaryButton,
  GhostButton,
  FileUploadField,
  LoadingRow,
  fieldClass,
  labelClass,
} from '@/components/admin/ui';
import { getSiteSettings } from '@/lib/firebase/content';
import { requireDb } from '@/lib/firebase/client';
import { COLLECTIONS, SITE_SETTINGS_DOC_ID, type SiteSettings } from '@/lib/firebase/types';

const blank: SiteSettings = {
  heroHeadline: '',
  heroSubheadline: '',
  heroImage: '',
  aboutTitle: '',
  aboutText: '',
  aboutImage: '',
  logo: '',
  contact: { address: '', phones: [], email: '', mapEmbedUrl: '', hours: '' },
  social: { facebook: '', instagram: '', linkedin: '', youtube: '' },
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(blank);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const s = await getSiteSettings();
        if (s) {
          setSettings({
            ...blank,
            ...s,
            contact: { ...blank.contact, ...s.contact },
            social: { ...blank.social, ...s.social },
          });
        }
      } catch {
        setError('Could not load settings.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      // setDoc with merge creates the document the first time, so a brand-new
      // Firebase project doesn't need the settings doc created by hand.
      await setDoc(
        doc(requireDb(), COLLECTIONS.siteSettings, SITE_SETTINGS_DOC_ID),
        { ...settings, updatedAt: serverTimestamp() },
        { merge: true }
      );
      refreshPublicSite();
      setSaved(true);
      window.setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('Could not save. Check you are signed in as an admin.');
    } finally {
      setSaving(false);
    }
  }

  function setContact(key: keyof NonNullable<SiteSettings['contact']>, value: string) {
    setSettings((s) => ({ ...s, contact: { ...s.contact, [key]: value } }));
  }

  function setSocial(key: keyof NonNullable<SiteSettings['social']>, value: string) {
    setSettings((s) => ({ ...s, social: { ...s.social, [key]: value } }));
  }

  const phones = settings.contact?.phones ?? [];

  if (loading) return <LoadingRow />;

  return (
    <>
      <AdminPageHeader
        title="Site Settings"
        description="Homepage copy, about text, contact details and social links — all without touching code."
      />

      {error && (
        <p className="mb-5 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <AdminCard>
          <h2 className="mb-5 font-display text-lg text-navy-900">Homepage hero</h2>
          <div className="grid gap-5">
            <div>
              <label className={labelClass} htmlFor="s-headline">Headline</label>
              <input
                id="s-headline"
                className={fieldClass}
                value={settings.heroHeadline ?? ''}
                onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="s-sub">Subheadline</label>
              <textarea
                id="s-sub"
                rows={2}
                className={`${fieldClass} resize-y`}
                value={settings.heroSubheadline ?? ''}
                onChange={(e) =>
                  setSettings({ ...settings, heroSubheadline: e.target.value })
                }
              />
            </div>
            <FileUploadField
              label="Hero background image"
              folder="site"
              accept="image/*"
              currentUrl={settings.heroImage || undefined}
              onUploaded={(r) => setSettings((s) => ({ ...s, heroImage: r.url }))}
              onCleared={() => setSettings((s) => ({ ...s, heroImage: '' }))}
            />
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="mb-5 font-display text-lg text-navy-900">About</h2>
          <div className="grid gap-5">
            <div>
              <label className={labelClass} htmlFor="s-atitle">Page title</label>
              <input
                id="s-atitle"
                className={fieldClass}
                value={settings.aboutTitle ?? ''}
                onChange={(e) => setSettings({ ...settings, aboutTitle: e.target.value })}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="s-atext">Company story</label>
              <textarea
                id="s-atext"
                rows={7}
                className={`${fieldClass} resize-y`}
                value={settings.aboutText ?? ''}
                onChange={(e) => setSettings({ ...settings, aboutText: e.target.value })}
              />
            </div>
            <FileUploadField
              label="About image"
              folder="site"
              accept="image/*"
              currentUrl={settings.aboutImage || undefined}
              onUploaded={(r) => setSettings((s) => ({ ...s, aboutImage: r.url }))}
              onCleared={() => setSettings((s) => ({ ...s, aboutImage: '' }))}
            />
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="mb-5 font-display text-lg text-navy-900">Contact details</h2>

          <div className="mb-5">
            <span className={labelClass}>Phone numbers</span>
            <div className="space-y-2">
              {phones.map((phone, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className={fieldClass}
                    value={phone}
                    placeholder="+91 63839 40823"
                    onChange={(e) => {
                      const next = [...phones];
                      next[i] = e.target.value;
                      setSettings((s) => ({ ...s, contact: { ...s.contact, phones: next } }));
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Remove number"
                    onClick={() =>
                      setSettings((s) => ({
                        ...s,
                        contact: { ...s.contact, phones: phones.filter((_, j) => j !== i) },
                      }))
                    }
                    className="rounded border border-navy-900/20 px-3 text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <GhostButton
              type="button"
              onClick={() =>
                setSettings((s) => ({
                  ...s,
                  contact: { ...s.contact, phones: [...phones, ''] },
                }))
              }
            >
              <Plus size={14} /> Add number
            </GhostButton>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="s-email">Email</label>
              <input
                id="s-email"
                type="email"
                className={fieldClass}
                value={settings.contact?.email ?? ''}
                onChange={(e) => setContact('email', e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="s-hours">Office hours</label>
              <input
                id="s-hours"
                className={fieldClass}
                placeholder="Mon–Sat, 9am – 7pm"
                value={settings.contact?.hours ?? ''}
                onChange={(e) => setContact('hours', e.target.value)}
              />
            </div>
          </div>

          <div className="mt-5">
            <label className={labelClass} htmlFor="s-addr">Address</label>
            <textarea
              id="s-addr"
              rows={2}
              className={`${fieldClass} resize-y`}
              value={settings.contact?.address ?? ''}
              onChange={(e) => setContact('address', e.target.value)}
            />
          </div>

          <div className="mt-5">
            <label className={labelClass} htmlFor="s-map">Google Maps embed URL</label>
            <input
              id="s-map"
              className={fieldClass}
              placeholder="https://www.google.com/maps?q=...&output=embed"
              value={settings.contact?.mapEmbedUrl ?? ''}
              onChange={(e) => setContact('mapEmbedUrl', e.target.value)}
            />
            <p className="mt-1.5 text-xs text-charcoal-500">
              In Google Maps: Share → Embed a map → copy the src URL from the iframe.
            </p>
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="mb-5 font-display text-lg text-navy-900">Branding &amp; social</h2>
          <FileUploadField
            label="Logo"
            folder="site"
            accept="image/*"
            currentUrl={settings.logo || undefined}
            onUploaded={(r) => setSettings((s) => ({ ...s, logo: r.url }))}
            onCleared={() => setSettings((s) => ({ ...s, logo: '' }))}
          />
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {(['facebook', 'instagram', 'linkedin', 'youtube'] as const).map((key) => (
              <div key={key}>
                <label className={`${labelClass} capitalize`} htmlFor={`s-${key}`}>
                  {key}
                </label>
                <input
                  id={`s-${key}`}
                  className={fieldClass}
                  placeholder="https://…"
                  value={settings.social?.[key] ?? ''}
                  onChange={(e) => setSocial(key, e.target.value)}
                />
              </div>
            ))}
          </div>
        </AdminCard>

        <div className="flex items-center gap-4">
          <PrimaryButton type="submit" busy={saving}>
            Save settings
          </PrimaryButton>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-700">
              <Check size={16} /> Saved
            </span>
          )}
        </div>
        <p className="text-xs text-charcoal-500">
          Public pages revalidate about once a minute, so changes appear shortly
          after saving.
        </p>
      </form>
    </>
  );
}
