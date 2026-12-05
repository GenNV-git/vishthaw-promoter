'use client';

import { useMemo, useState } from 'react';
import type { Project } from '@/lib/firebase/types';
import { ProjectCard } from './ProjectCard';
import { cn } from '@/lib/utils/cn';

type P = Pick<Project, 'id' | 'name' | 'location' | 'coverImage' | 'status' | 'category' | 'description'>;

const FILTERS = [
  { key: 'all', label: 'All projects' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
] as const;

export function ProjectsBrowser({ projects }: { projects: P[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('all');

  // Only offer tabs that have at least one project behind them.
  const tabs = FILTERS.filter((f) => f.key === 'all' || projects.some((p) => p.status === f.key));
  const shown = useMemo(
    () => (filter === 'all' ? projects : projects.filter((p) => p.status === filter)),
    [filter, projects]
  );

  return (
    <div>
      {tabs.length > 2 && (
        <div role="tablist" aria-label="Filter projects" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
          {tabs.map((t) => {
            const count = t.key === 'all' ? projects.length : projects.filter((p) => p.status === t.key).length;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={filter === t.key}
                onClick={() => setFilter(t.key)}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300',
                  filter === t.key
                    ? 'border-navy-900 bg-navy-900 text-ivory-100'
                    : 'border-navy-900/15 text-navy-900 hover:border-gold-600 hover:text-brand-700'
                )}
              >
                {t.label}
                <span className={cn('rounded-full px-1.5 text-xs', filter === t.key ? 'bg-gold-500 text-navy-950' : 'bg-navy-900/5')}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {shown.map((p, i) => (
          <div key={p.id} className="animate-[vs-rise_0.7s_var(--ease-premium)_both]" style={{ animationDelay: `${i * 70}ms` }}>
            <ProjectCard project={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
