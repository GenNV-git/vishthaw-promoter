import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { requireStorage } from './client';

/** Folders mirror the structure in storage.rules. */
export type StorageFolder = 'brochures' | 'projects' | 'site';

/** Human-readable size for the "PDF · 8.4 MB" line on brochure cards. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Strips characters that break Storage paths, keeps the file recognisable. */
function safeName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return `${Date.now()}-${cleaned}`;
}

export interface UploadResult {
  url: string;
  path: string;
  size: number;
  sizeLabel: string;
}

/**
 * Uploads a file and reports progress 0-100.
 * Returns both the download URL (stored in Firestore) and the storage path
 * (kept so the admin can delete or replace the file later).
 */
export function uploadFile(
  file: File,
  folder: StorageFolder,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const storage = requireStorage();
  const path = `${folder}/${safeName(file.name)}`;
  const task = uploadBytesResumable(ref(storage, path), file, {
    contentType: file.type,
  });

  return new Promise((resolve, reject) => {
    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      reject,
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({
            url,
            path,
            size: file.size,
            sizeLabel: formatFileSize(file.size),
          });
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

/** Best-effort delete — a missing file should not break the admin flow. */
export async function deleteFile(path: string): Promise<void> {
  try {
    await deleteObject(ref(requireStorage(), path));
  } catch {
    /* already gone, or never uploaded */
  }
}
