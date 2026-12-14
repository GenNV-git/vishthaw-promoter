import Image from '@/components/ui/Img';
import { cn } from '@/lib/utils/cn';
import { isPlot, layoutForProject } from '@/lib/layouts';
import { PlanChart } from '@/components/plots/PlanChart';

/**
 * Project image, or - when a project has no photo yet - its approved layout
 * plan in gold (projects with a 3D layout) or a branded survey drawing, so a
 * project added in Admin never shows an empty grey box.
 */
/** Images whose file name says "render" are artist's impressions, and are labelled as such. */
export const isRender = (src?: string) => !!src && /render/i.test(src);

export function ProjectVisual({
  src,
  name,
  projectId,
  sizes,
  priority,
  className,
  imgClassName,
}: {
  src?: string;
  name: string;
  /** Firestore id, to find the project's layout plan. */
  projectId?: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  const layout = !src && projectId ? layoutForProject({ id: projectId, name }) : null;
  return (
    <div className={cn('relative overflow-hidden bg-navy-900', className)}>
      {!src && layout ? (
        <div className={cn('absolute inset-0 bg-[radial-gradient(110%_80%_at_50%_100%,#164c80_0%,#0d2844_50%,#071a30_100%)]', imgClassName)}>
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(rgba(249,197,31,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(249,197,31,0.05)_1px,transparent_1px)] bg-[size:24px_24px]" />
          <div className="absolute inset-x-[10%] bottom-[1%] top-[50%] flex items-center [transform:perspective(900px)_rotateX(46deg)_rotateZ(-12deg)]">
            <PlanChart layout={layout} theme="gold" />
          </div>
          <div className="absolute inset-x-0 top-[21%] text-center">
            <p className="font-display text-2xl text-ivory-100">{name}</p>
            <p className="mt-1 text-xs tracking-wide text-gold-300/80">Approved layout · {layout.plots.filter(isPlot).length} plots</p>
          </div>
        </div>
      ) : src ? (
        <>
          <Image
            src={src}
            alt={isRender(src) ? `${name}, artist's impression of the layout` : name}
            fill
            sizes={sizes}
            priority={priority}
            className={cn('object-cover', imgClassName)}
          />
          {isRender(src) && (
            <span className="absolute right-3 top-3 rounded-full bg-navy-950/60 px-2.5 py-1 text-[10px] font-medium tracking-wide text-ivory-100/90 backdrop-blur">
              Artist&apos;s impression
            </span>
          )}
        </>
      ) : (
        <div className={cn('absolute inset-0', imgClassName)}>
          <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="pv-bg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="rgb(18 56 95)" />
                <stop offset="1" stopColor="rgb(7 26 48)" />
              </linearGradient>
            </defs>
            <rect width="400" height="300" fill="url(#pv-bg)" />
            <g fill="none" stroke="rgb(253 226 143)" strokeOpacity=".16">
              {Array.from({ length: 4 }).map((_, r) =>
                Array.from({ length: 7 }).map((__, c) => (
                  <rect key={`${r}-${c}`} x={22 + c * 52} y={30 + r * 62 + (r > 1 ? 24 : 0)} width="46" height="54" rx="2" />
                ))
              )}
            </g>
            <rect x="0" y="152" width="400" height="20" fill="rgb(253 226 143)" fillOpacity=".08" />
            <line x1="0" y1="162" x2="400" y2="162" stroke="rgb(253 226 143)" strokeOpacity=".35" strokeDasharray="8 8" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <svg aria-hidden viewBox="0 0 120 16" className="h-3 w-24 text-gold-400">
              <path d="M0 3 H47 L60 13.5 L73 3 H120" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <p className="mt-3 font-display text-2xl text-ivory-100">{name}</p>
            <p className="mt-1 text-xs text-ivory-100/50">Photos coming soon</p>
          </div>
        </div>
      )}
    </div>
  );
}
