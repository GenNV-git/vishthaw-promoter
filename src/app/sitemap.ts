import { TOOLS } from '@/lib/tools';
import { GUIDES } from '@/lib/guides';
import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-config';
import { loadProjects } from '@/lib/site-data';
import { layoutForProject } from '@/lib/layouts';

export const revalidate = 3600;

/** Every public page, plus one entry per project (and its 3D plot picker). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  const projects = await loadProjects().catch(() => []);
  return [
    page('/', 1, 'weekly'),
    page('/projects', 0.9, 'weekly'),
    ...projects.flatMap((p) => [
      page(`/projects/${p.id}`, 0.9, 'weekly'),
      ...(layoutForProject(p) ? [page(`/projects/${p.id}/plots`, 0.8, 'daily')] : []),
    ]),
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
