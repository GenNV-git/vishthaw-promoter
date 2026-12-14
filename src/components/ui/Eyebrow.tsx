import { cn } from '@/lib/utils/cn';
import { LeafMark } from '@/components/brand/Leaf';

/**
 * Small yellow label above a heading, with a thin yellow rule on each side
 * when centred (one rule when left-aligned) - the Vishthaw section marker.
 * `leaf` adds a small green leaf at the end of the rule: used for Vishthaw
 * Green Paradise sections only.
 */
export function Eyebrow({
  children,
  center,
  onDark,
  leaf,
  className,
}: {
  children: React.ReactNode;
  center?: boolean;
  onDark?: boolean;
  /** Green Paradise sections only. */
  leaf?: boolean;
  className?: string;
}) {
  return (
    <p
      data-reveal="up"
      className={cn(
        'flex items-center gap-3 text-[15px] font-medium tracking-wide sm:text-base',
        onDark ? 'text-gold-400' : 'text-gold-600',
        center && 'justify-center',
        className
      )}
    >
      <span aria-hidden className="flex items-center gap-1">
        <span className={cn('h-px w-8 sm:w-14', onDark ? 'bg-gold-400' : 'bg-gold-500')} />
        {leaf && <LeafMark className={onDark ? 'text-[#7fd38a]' : 'text-[#3a9a4f]'} />}
      </span>
      {children}
      {center && (
        <span aria-hidden className="flex items-center gap-1">
          {leaf && <LeafMark className={cn('-scale-x-100', onDark ? 'text-[#7fd38a]' : 'text-[#3a9a4f]')} />}
          <span className={cn('h-px w-8 sm:w-14', onDark ? 'bg-gold-400' : 'bg-gold-500')} />
        </span>
      )}
    </p>
  );
}
