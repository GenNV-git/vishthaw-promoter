import { cn } from '@/lib/utils/cn';

/**
 * Small yellow label above a heading, with a thin yellow rule on each side
 * when centred (one rule when left-aligned) - the Vishthaw section marker.
 */
export function Eyebrow({
  children,
  center,
  onDark,
  className,
}: {
  children: React.ReactNode;
  center?: boolean;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <p
      data-reveal="up"
      className={cn(
        'flex items-center gap-3 text-[15px] font-medium tracking-wide sm:text-base',
        onDark ? 'text-gold-400' : 'text-gold-500',
        center && 'justify-center',
        className
      )}
    >
      <span aria-hidden className={cn('h-px w-10 sm:w-16', onDark ? 'bg-gold-400' : 'bg-gold-500')} />
      {children}
      {center && <span aria-hidden className={cn('h-px w-10 sm:w-16', onDark ? 'bg-gold-400' : 'bg-gold-500')} />}
    </p>
  );
}
