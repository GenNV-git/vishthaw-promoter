import type { Brochure } from '@/lib/firebase/types';

/**
 * Categories present on published brochures, sorted, so a new category typed
 * in the admin appears on /brochures automatically.
 */
export function deriveCategories(brochures: Brochure[]): string[] {
  const set = new Set<string>();
  brochures.forEach((b) => {
    if (b.category?.trim()) set.add(b.category.trim());
  });
  return Array.from(set).sort();
}
