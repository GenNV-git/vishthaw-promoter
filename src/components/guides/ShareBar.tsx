'use client';

import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/** Share a guide: WhatsApp, the phone's share sheet (where offered) and copy link. */
export function ShareBar({ url, title, tone = 'dark', className }: { url: string; title: string; tone?: 'dark' | 'light'; className?: string }) {
  const [copied, setCopied] = useState(false);
  const dark = tone === 'dark';
  const btn = cn(
    'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
    dark ? 'glass-dark text-white hover:bg-white/15' : 'bg-white text-brand-700 ring-1 ring-brand-600/25 hover:bg-brand-600 hover:text-white'
  );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const share = async () => {
    try {
      await navigator.share({ title, url });
    } catch {}
  };
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className={cn('mr-1 text-xs font-bold uppercase tracking-[0.18em]', dark ? 'text-white/50' : 'text-charcoal-500')}>Share</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`} target="_blank" rel="noopener noreferrer" className={btn}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden fill="currentColor">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
        </svg>
        WhatsApp
      </a>
      <button type="button" onClick={share} className={cn(btn, 'sm:hidden')}>
        <Share2 size={16} /> Share
      </button>
      <button type="button" onClick={copy} className={btn} aria-live="polite">
        {copied ? <Check size={16} /> : <Link2 size={16} />}
        {copied ? 'Link copied' : 'Copy link'}
      </button>
    </div>
  );
}
