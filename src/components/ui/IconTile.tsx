import { cn } from '@/lib/utils/cn';

/** Navy tile holding an icon, with a small yellow corner dot. */
export function IconTile({ children, className, size = 'md', light }: { children: React.ReactNode; className?: string; size?: 'sm' | 'md' | 'lg'; light?: boolean }) {
  const s = size === 'sm' ? 'h-10 w-10 rounded-xl' : size === 'lg' ? 'h-16 w-16 rounded-2xl' : 'h-12 w-12 rounded-xl';
  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center',
        light ? 'bg-white/10 text-gold-400 ring-1 ring-white/20' : 'bg-navy-900 text-gold-400 shadow-[0_10px_20px_-12px_rgba(13,40,68,0.8)]',
        s,
        className
      )}
    >
      {children}
      <span aria-hidden className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-gold-500" />
    </span>
  );
}
