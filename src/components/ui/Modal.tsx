'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Accessible modal: locks background scroll, closes on Escape or backdrop
 * click, restores focus to the trigger on close, and keeps Tab inside the
 * dialog so keyboard users can't wander behind the overlay.
 *
 * `sheet` - on phones (under 640 px) the dialog becomes a bottom sheet that
 * slides up from the bottom edge, can be swiped down to close by its handle,
 * and lifts above the on-screen keyboard while a field is being typed in.
 * Tablets and desktops still get the centred dialog.
 */
export function Modal({
  open,
  onClose,
  children,
  labelledBy,
  className,
  sheet = false,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  labelledBy?: string;
  className?: string;
  sheet?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const drag = useDragControls();
  const isSheet = sheet && typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;
  // keyboard-safe space for the bottom sheet (from the visual viewport)
  const [vv, setVv] = useState<{ kb: number; h: number } | null>(null);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panelRef.current) return;

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    // Move focus into the dialog itself once it has mounted (not onto a field
    // or the close button: no keyboard popping up on phones and no focus ring
    // drawn on a button nobody pressed). Tab then goes to the first control.
    const t = window.setTimeout(() => {
      panelRef.current?.focus({ preventScroll: true });
    }, 50);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(t);
      document.body.style.overflow = overflow;
      previouslyFocused.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  useEffect(() => {
    const v = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!open || !isSheet || !v) return;
    const update = () =>
      setVv({ kb: Math.max(0, Math.round(window.innerHeight - v.height - v.offsetTop)), h: Math.round(v.height) });
    update();
    v.addEventListener('resize', update);
    v.addEventListener('scroll', update);
    return () => {
      v.removeEventListener('resize', update);
      v.removeEventListener('scroll', update);
    };
  }, [open, isSheet]);

  if (typeof window === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className={cn(
            'fixed inset-0 z-[200] flex justify-center',
            isSheet ? 'items-end p-0' : 'items-center p-4 sm:p-6'
          )}
        >
          <motion.div
            className={cn('absolute inset-0 bg-navy-950/60', isSheet ? 'backdrop-blur-[3px]' : 'backdrop-blur-sm')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: isSheet ? 0.3 : 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className={cn(
              'relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-navy-900/10 bg-white p-7 shadow-soft',
              className,
              isSheet &&
                'max-w-none overflow-y-auto overscroll-contain rounded-b-none rounded-t-[28px] border-x-0 border-b-0 pb-[env(safe-area-inset-bottom)] shadow-[0_-30px_60px_-20px_rgba(0,0,0,0.6)]'
            )}
            style={
              isSheet
                ? { marginBottom: vv?.kb ?? 0, maxHeight: vv ? vv.h - 10 : '92dvh' }
                : undefined
            }
            initial={isSheet ? { y: '100%' } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={isSheet ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
            exit={isSheet ? { y: '100%' } : { opacity: 0, y: 10, scale: 0.985 }}
            transition={isSheet ? { duration: 0.5, ease: EASE } : { duration: 0.25, ease: EASE }}
            drag={isSheet ? 'y' : false}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.75 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 500) onClose();
            }}
          >
            {isSheet && (
              <div
                aria-hidden
                onPointerDown={(e) => drag.start(e)}
                className="absolute inset-x-0 top-0 z-30 flex h-7 cursor-grab touch-none justify-center pt-2.5"
              >
                <span className="h-[5px] w-11 rounded-full bg-white/80 shadow-[0_1px_4px_rgba(0,0,0,0.25)]" />
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className={cn(
                'absolute z-40 transition-colors',
                sheet
                  ? 'right-3.5 top-3.5 grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-navy-950/35 text-white backdrop-blur-md hover:bg-navy-950/60 md:border-navy-900/10 md:bg-white md:text-brand-600 md:hover:bg-sand-100'
                  : 'right-4 top-4 rounded p-1.5 text-charcoal-500 hover:text-brand-600'
              )}
            >
              <X size={sheet ? 17 : 18} />
            </button>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
