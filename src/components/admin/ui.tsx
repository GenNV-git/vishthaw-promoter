'use client';

import { useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { uploadFile, type StorageFolder, type UploadResult } from '@/lib/firebase/storage';

export const fieldClass =
  'w-full rounded border border-navy-900/15 bg-white px-3.5 py-2.5 text-sm text-charcoal-900 focus:border-gold-500 focus:outline-none';

export const labelClass = 'mb-1.5 block text-xs font-semibold text-navy-800';

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl text-navy-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-charcoal-700">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-card border border-navy-900/10 bg-white p-6 shadow-card ${className}`}>
      {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  busy,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return (
    <button
      {...rest}
      disabled={busy || rest.disabled}
      className="inline-flex items-center justify-center gap-2 rounded bg-gradient-to-b from-gold-400 to-gold-600 px-5 py-2.5 text-sm font-semibold text-navy-950 disabled:opacity-60"
    >
      {busy && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className="inline-flex items-center gap-2 rounded border border-navy-900/20 px-4 py-2.5 text-sm text-navy-900 hover:bg-navy-900/5 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

export function DangerButton({
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className="inline-flex items-center gap-2 rounded border border-red-300 px-4 py-2.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

/**
 * File picker that uploads straight to Cloud Storage and hands back the
 * download URL. Shows real progress so large brochure PDFs don't look frozen.
 */
export function FileUploadField({
  label,
  folder,
  accept,
  currentUrl,
  onUploaded,
  onCleared,
  onFile,
  helpText,
}: {
  label: string;
  folder: StorageFolder;
  accept: string;
  currentUrl?: string;
  onUploaded: (result: UploadResult) => void;
  /** The chosen file itself (e.g. to make a cover from a PDF), called once the upload has finished. */
  onFile?: (file: File) => void;
  onCleared?: () => void;
  helpText?: string;
}) {
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      const result = await uploadFile(file, folder, setProgress);
      onUploaded(result);
      onFile?.(file);
      setProgress(null);
    } catch {
      setError('Upload failed. Check your connection and try again.');
      setProgress(null);
    } finally {
      e.target.value = '';
    }
  }

  const isImage = accept.includes('image');

  return (
    <div>
      <span className={labelClass}>{label}</span>

      {currentUrl && (
        <div className="mb-3 flex items-center gap-3">
          {isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentUrl}
              alt=""
              className="h-16 w-24 rounded border border-navy-900/10 object-cover"
            />
          ) : (
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-brand-700 underline"
            >
              View current file
            </a>
          )}
          {onCleared && (
            <button
              type="button"
              onClick={onCleared}
              className="rounded p-1.5 text-charcoal-500 hover:text-red-600"
              aria-label="Remove"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-navy-900/20 px-4 py-2.5 text-sm text-navy-900 hover:bg-navy-900/5">
        <Upload size={15} />
        {currentUrl ? 'Replace file' : 'Choose file'}
        <input type="file" accept={accept} onChange={handleChange} className="hidden" />
      </label>

      {progress !== null && (
        <div className="mt-2">
          <div className="h-1.5 w-full overflow-hidden rounded bg-navy-900/10">
            <div
              className="h-full bg-gold-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-charcoal-500">Uploading… {progress}%</p>
        </div>
      )}

      {helpText && <p className="mt-1.5 text-xs text-charcoal-500">{helpText}</p>}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-card border border-dashed border-navy-900/20 py-14 text-center text-sm text-charcoal-500">
      {message}
    </div>
  );
}

export function LoadingRow() {
  return (
    <div className="flex items-center justify-center py-14 text-charcoal-500">
      <Loader2 className="animate-spin" />
    </div>
  );
}
