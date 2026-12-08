'use client';

import { useState } from 'react';
import { ExternalLink, Instagram, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { FOUNDER_HANDLE, instagramEmbedUrl, instagramPostUrl } from '@/lib/founder';

/**
 * A button that opens one of the founder's Instagram videos in a dark
 * pop-up. The video plays inside Instagram's own embed (no download, no
 * extra script), and a link opens it in the Instagram app.
 */
export function ReelButton({
  code,
  title,
  className,
  children,
  ariaLabel,
}: {
  code: string;
  title: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const labelId = `reel-${code}`;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setLoaded(false);
          setOpen(true);
        }}
        className={className}
        aria-label={ariaLabel ?? `Play video: ${title}`}
        aria-haspopup="dialog"
      >
        {children}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy={labelId} className="!max-w-[430px] !border-white/10 !bg-navy-950 !p-0 text-white">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 pr-14">
          <div className="min-w-0">
            <p id={labelId} className="truncate font-display text-lg leading-tight">
              {title}
            </p>
            <p className="text-xs text-white/55">@{FOUNDER_HANDLE} on Instagram</p>
          </div>
        </div>
        <div className="relative bg-white">
          {!loaded && (
            <div className="absolute inset-0 grid place-items-center bg-navy-950 text-white/70">
              <span className="flex items-center gap-2 text-sm">
                <Loader2 size={18} className="animate-spin text-gold-400" /> Loading video
              </span>
            </div>
          )}
          <iframe
            title={title}
            src={instagramEmbedUrl(code)}
            onLoad={() => setLoaded(true)}
            className="block h-[min(72dvh,700px)] w-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
            allowFullScreen
            loading="lazy"
          />
        </div>
        <a
          href={instagramPostUrl(code)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-gold-300 transition-colors hover:text-gold-400"
        >
          <Instagram size={16} /> Open in Instagram <ExternalLink size={13} className="opacity-70" />
        </a>
      </Modal>
    </>
  );
}
