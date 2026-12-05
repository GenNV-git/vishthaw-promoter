import { cn } from '@/lib/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded bg-navy-900/10', className)} />;
}

/** Matches the card shape so the grid doesn't jump when data arrives. */
export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-navy-900/10 bg-white">
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="space-y-3 p-6">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}
