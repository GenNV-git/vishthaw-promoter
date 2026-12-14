'use client';

import { useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Photos / Videos tabs for a project's gallery. Photos is the default tab;
 * Videos shows the same film and reels as the home page. Arrow keys move
 * between the tabs. The Videos panel stays on the page while hidden, so its
 * players load in the background; its cover pictures still wait until the tab
 * is opened (hidden lazy images are not fetched).
 */
export function MediaTabs({ photos, videos }: { photos: React.ReactNode; videos: React.ReactNode }) {
  const [tab, setTab] = useState<'photos' | 'videos'>('photos');
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabs = [
    { key: 'photos' as const, label: 'Photos' },
    { key: 'videos' as const, label: 'Videos' },
  ];

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    setTab(tabs[j].key);
    refs.current[j]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Gallery" className="inline-flex rounded-full bg-sand-100 p-1 ring-1 ring-navy-900/10">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${id}-${t.key}-tab`}
            role="tab"
            type="button"
            aria-selected={tab === t.key}
            aria-controls={`${id}-${t.key}-panel`}
            tabIndex={tab === t.key ? 0 : -1}
            onClick={() => setTab(t.key)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'min-h-11 min-w-[7.5rem] rounded-full px-6 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
              tab === t.key ? 'bg-brand-600 text-white shadow-sm' : 'text-charcoal-700 hover:text-navy-900',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div id={`${id}-photos-panel`} role="tabpanel" aria-labelledby={`${id}-photos-tab`} hidden={tab !== 'photos'} className="mt-6">
        {photos}
      </div>
      <div id={`${id}-videos-panel`} role="tabpanel" aria-labelledby={`${id}-videos-tab`} hidden={tab !== 'videos'} className="mt-6">
        {videos}
      </div>
    </div>
  );
}
