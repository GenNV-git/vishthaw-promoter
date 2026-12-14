import type { PlotStatus, SiteLayout } from './types';
import { GREEN_PARADISE_LAYOUT } from './green-paradise';

export * from './types';

/**
 * Interactive 3D plot layouts. Add a project's surveyed layout here (see
 * types.ts) to switch on "Pick a plot in 3D" for it.
 */
const LAYOUTS: SiteLayout[] = [GREEN_PARADISE_LAYOUT];

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Finds the plot layout for a project: by its Firestore id first, then by
 * name (or another spelling of it), so it still works if the project was
 * created with an auto id.
 */
export function layoutForProject(p: { id: string; name?: string } | null | undefined): SiteLayout | null {
  if (!p) return null;
  const byId = LAYOUTS.find((l) => l.projectId === p.id);
  if (byId) return byId;
  const name = norm(p.name ?? '');
  if (!name) return null;
  return LAYOUTS.find((l) => [l.projectName, ...(l.aliases ?? [])].some((n) => name.includes(norm(n)))) ?? null;
}

/** A layout by its project id (e.g. 'kangai-nagar'). */
export function layoutById(id: string | null | undefined): SiteLayout | null {
  return (id && LAYOUTS.find((l) => l.projectId === id)) || null;
}

/** Plot count and size range for one-line summaries ("15 plots · 1,865–2,192 sq ft"). */
export function layoutSummary(l: SiteLayout): string {
  const plots = l.plots.filter((p) => p.kind !== 'shop');
  const sizes = plots.map((p) => Math.round(p.areaSqm * 10.7639));
  return `${plots.length} plots · ${Math.min(...sizes).toLocaleString('en-IN')}–${Math.max(...sizes).toLocaleString('en-IN')} sq ft`;
}

/**
 * A plot's status. Admin -> Plot availability saves every plot of a project,
 * so once anything is saved that wins. Before that, the layout's starting
 * statuses apply (e.g. plots sold before the website listed them); anything
 * else is available.
 */
export function statusOf(map: Record<string, PlotStatus> | undefined, no: number, layout?: SiteLayout | null): PlotStatus {
  const saved = map && Object.keys(map).length > 0;
  const s = saved ? map[String(no)] : layout?.startingStatus?.[no];
  return s === 'reserved' || s === 'sold' ? s : 'available';
}
