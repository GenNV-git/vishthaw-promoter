import { layoutForProject, layoutSummary } from '@/lib/layouts';
import type { Brochure, Project } from '@/lib/firebase/types';
import type { BrochureListItem } from '@/components/brochures/BrochureLibrary';

const norm = (s?: string) => (s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

/** The project a brochure belongs to: its linked project, else one whose name matches. */
export function projectOfBrochure(b: Pick<Brochure, 'projectId' | 'projectName' | 'title'>, projects: Project[]): Project | undefined {
  return (
    (b.projectId && projects.find((p) => p.id === b.projectId)) ||
    (b.projectName && projects.find((p) => norm(p.name) === norm(b.projectName))) ||
    projects.find((p) => p.name && norm(b.title).includes(norm(p.name))) ||
    undefined
  );
}

/**
 * Brochures as the public site shows them: Firestore timestamps removed
 * (they can't cross into client components) and filled in from the linked
 * project - its current name, its cover photo and a one-line plot summary -
 * so a brochure added in Admin with only a title and a PDF still looks complete.
 */
export function brochuresForSite(brochures: Brochure[], projects: Project[]): BrochureListItem[] {
  return brochures.map(({ createdAt, updatedAt, ...b }) => {
    void createdAt;
    void updatedAt;
    const project = projectOfBrochure(b, projects);
    const layout = project ? layoutForProject(project) : null;
    return {
      ...b,
      projectId: project?.id ?? b.projectId,
      projectName: project?.name ?? b.projectName,
      category: b.category || project?.category || undefined,
      projectCover: project?.coverImage || undefined,
      layoutKey: layout?.projectId,
      summary: layout ? layoutSummary(layout) : project?.location || undefined,
    };
  });
}
