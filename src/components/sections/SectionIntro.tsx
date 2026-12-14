import { cn } from '@/lib/utils/cn';
import { Eyebrow } from '@/components/ui/Eyebrow';

/** Heading block used at the top of most sections: gold eyebrow, navy heading, lead text. */
export function SectionIntro({
  eyebrow,
  title,
  text,
  onDark,
  accent,
  center,
  leaf,
  className,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  text?: React.ReactNode;
  onDark?: boolean;
  /** Brand-blue heading, for a few hero-level sections only. */
  accent?: boolean;
  center?: boolean;
  /** Green leaf on the eyebrow: Green Paradise sections only. */
  leaf?: boolean;
  /** @deprecated kept for older call sites */
  mark?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn('max-w-2xl', center && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow center={center} onDark={onDark} leaf={leaf} className="mb-4">{eyebrow}</Eyebrow>}
      <h2 data-reveal="up" className={cn('h-section', onDark ? 'text-white' : accent ? 'text-brand-600' : 'text-navy-900')}>
        {title}
      </h2>
      {text && (
        <p
          data-reveal="up"
          style={{ ['--d' as string]: '100ms' }}
          className={cn('t-lead mt-5', onDark ? 'text-white/75' : 'text-charcoal-700')}
        >
          {text}
        </p>
      )}
      {children}
    </div>
  );
}
