import variants from './image-variants.json';

/**
 * Image loader for next/image (set in next.config.mjs).
 *
 * Photos are served as ready-made static files instead of being resized by
 * the server on each request: scripts/image-variants.mjs saves copies at a
 * few widths in public/v, and this picks the smallest copy that is at least
 * as wide as the browser asked for. Static files load at once, are cached by
 * the browser and any CDN, and keep loading even when a phone cancels a
 * download half-way while scrolling (which could leave the built-in resizer
 * stuck, so a photo never appeared).
 */
const COPIES = variants as Record<string, number[]>;

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const widths = COPIES[src];
  const w = widths?.find((v) => v >= width);
  if (w) return `/v${src.replace(/\.[a-z0-9]+$/i, '')}-${w}.webp`;

  if (src.startsWith('https://images.unsplash.com/')) {
    const url = new URL(src);
    url.searchParams.set('w', String(width));
    return url.toString();
  }
  // The original file (wider than every copy, an upload, or a photo added
  // since the copies were last made).
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
