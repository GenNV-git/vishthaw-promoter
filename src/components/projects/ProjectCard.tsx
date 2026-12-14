import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { Project } from '@/lib/firebase/types';
import { ProjectVisual } from './ProjectVisual';
import { cn } from '@/lib/utils/cn';
import { layoutForProject } from '@/lib/layouts';

const STATUS: Record<string, { label: string; dot: string }> = {
  ongoing: { label: 'Ongoing', dot: 'bg-emerald-400' },
  completed: { label: 'Completed', dot: 'bg-gold-400' },
  upcoming: { label: 'Upcoming', dot: 'bg-brand-600' },
};

type CardProject = Pick<Project, 'id' | 'name' | 'location' | 'coverImage' | 'status' | 'category' | 'description'>;

export function ProjectCard({ project, className }: { project: CardProject; className?: string }) {
  const s = STATUS[project.status] ?? { label: project.status, dot: 'bg-gold-400' };
  const excerpt = project.description?.split(/\n/)[0]?.trim() || layoutForProject(project)?.overview?.[0];

  return (
    <Link
      href={`/projects/${project.id}`}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-3xl border border-navy-900/10 bg-white shadow-[0_24px_50px_-36px_rgba(13,40,68,0.5)] transition-all duration-500 ease-premium hover:-translate-y-1.5 hover:shadow-[0_40px_70px_-40px_rgba(13,40,68,0.6)]',
        className
      )}
    >
      <div className="relative">
        <ProjectVisual
          src={project.coverImage}
          name={project.name}
          projectId={project.id}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="aspect-[4/3] w-full"
          imgClassName="transition-transform duration-[1.2s] ease-premium group-hover:scale-[1.06]"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-navy-950/75 px-3 py-1.5 text-xs font-medium text-ivory-100 backdrop-blur">
          <span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} /> {s.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        {project.category && <p className="text-xs font-medium text-gold-700">{project.category}</p>}
        <h3 className="h-card mt-1.5 text-navy-900">{project.name}</h3>
        {project.location && (
          <p className="mt-2 flex items-start gap-1.5 text-sm text-charcoal-500">
            <MapPin size={15} className="mt-0.5 shrink-0 text-gold-600" /> {project.location}
          </p>
        )}
        {excerpt && <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-charcoal-700">{excerpt}</p>}
        <span className="mt-auto flex items-center justify-between border-t border-navy-900/10 pt-5 text-sm font-semibold text-navy-900">
          <span className="pt-0">View project</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ivory-200 text-navy-900 transition-all duration-500 ease-premium group-hover:rotate-45 group-hover:bg-gold-500">
            <ArrowUpRight size={16} />
          </span>
        </span>
      </div>
    </Link>
  );
}
