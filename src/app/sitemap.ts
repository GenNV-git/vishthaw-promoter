import { TOOLS } from '@/lib/tools';
import { GUIDES } from '@/lib/guides';
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-config';
import { loadProjects } from '@/lib/site-data';
import { layoutForProject } from '@/lib/layouts';

export const revalidate = 3600;

const abs = (u: string) => (u.startsWith('http') ? u : `${SITE_URL}${u.startsWith('/') ? u : `/${u}`}`);

/**
 * Every public page, plus one entry per project (and its 3D plot picker).
 * No "last modified" dates: the old ones changed on every visit, and Google
 * stops trusting sitemap dates that are not real.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
    extra: Partial<MetadataRoute.Sitemap[number]> = {}
  ) => ({ url: `${SITE_URL}${path}`, changeFrequency, priority, ...extra });

  const projects = await loadProjects().catch(() => []);
  return [
    page('/', 1, 'weekly', { images: [abs('/brand/og-image.jpg')] }),
    page('/projects', 0.9, 'weekly'),
    ...projects.flatMap((p) => {
      const images = [p.coverImage, ...(p.galleryImages ?? [])].filter((u): u is string => Boolean(u)).slice(0, 20).map(abs);
      return [
        page(`/projects/${p.id}`, 0.9, 'weekly', images.length ? { images } : {}),
        ...(layoutForProject(p) ? [page(`/projects/${p.id}/plots`, 0.8, 'daily')] : []),
      ];
    }),
    page('/amenities', 0.7, 'monthly'),
    page('/brochures', 0.7, 'monthly'),
    page('/emi-calculator', 0.6, 'monthly'),
    page('/tools', 0.6, 'monthly'),
    ...TOOLS.filter((t) => t.href.startsWith('/tools/')).map((t) => page(t.href, 0.5, 'monthly')),
    page('/guides', 0.6, 'monthly'),
    ...GUIDES.map((g) => page(g.href, 0.6, 'monthly')),
    page('/about', 0.7, 'monthly'),
    page('/founder', 0.7, 'weekly'),
    page('/contact', 0.8, 'monthly'),
    page('/enquire', 0.8, 'monthly'),
    page('/privacy', 0.2, 'yearly'),
  ];
}
