import { cn } from '@/lib/utils/cn';

/** Faint survey-grid texture for dark sections. Purely decorative. */
export function GridPattern({ className, id = 'vs-grid' }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}>
      <defs>
        <pattern id={id} width="96" height="96" patternUnits="userSpaceOnUse">
          <path d="M96 0H0V96" fill="none" stroke="currentColor" strokeWidth="0.6" />
          <path d="M48 0V96M0 48H96" fill="none" stroke="currentColor" strokeWidth="0.3" strokeDasharray="2 6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
