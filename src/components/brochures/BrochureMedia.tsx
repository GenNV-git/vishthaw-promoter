import Image from '@/components/ui/Img';
import { cn } from '@/lib/utils/cn';
import { layoutById } from '@/lib/layouts';
import { PlanChart } from '@/components/plots/PlanChart';
import type { BrochureListItem } from './BrochureLibrary';

/**
 * The picture at the top of a brochure card, whatever Admin has filled in:
 *  - a cover photo uploaded in Admin -> full-bleed photo
 *  - page 1 of the PDF (made in Admin) -> the brochure standing on a soft backdrop
 *  - no cover, but the linked project has a photo -> that photo
 *  - nothing at all -> a drawn Vishthaw cover (gold layout plan when the project has one)
 * so a new brochure never shows an empty box.
 */
export function BrochureMedia({ b, sizes, zoom = true }: { b: BrochureListItem; sizes: string; zoom?: boolean }) {
  const hover = zoom ? 'transition-transform duration-[1.2s] ease-premium group-hover:scale-[1.06]' : '';
  const photo = b.coverImage && !b.coverFromPdf ? b.coverImage : !b.coverImage ? b.projectCover : undefined;
  if (photo) {
    return <Image src={photo} alt={b.title} fill sizes={sizes} loading="lazy" className={cn('object-cover', hover)} />;
  }
  const page = b.coverFromPdf ? b.coverImage : undefined;
  return (
    <div className="absolute inset-0 overflow-hidden bg-navy-950">
      {page ? (
        <Image src={page} alt="" fill sizes="200px" loading="lazy" aria-hidden className="scale-125 object-cover opacity-50 blur-2xl" />
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_100%,#164c80_0%,#0d2844_55%,#071a30_100%)] [background-size:auto] before:absolute before:inset-0 before:bg-[linear-gradient(rgba(249,197,31,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(249,197,31,0.06)_1px,transparent_1px)] before:bg-[size:22px_22px] before:content-['']"
        />
      )}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-navy-950/20 via-transparent to-navy-950/50" />
      {/* warm light behind the brochure */}
      <div aria-hidden className="absolute left-1/2 top-[55%] h-[75%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-500/25 blur-3xl" />
      <div
        className="absolute bottom-[-6%] left-1/2 top-[11%] aspect-[210/297] transition-transform duration-700 ease-premium [transform-origin:50%_100%] [transform:translateX(-50%)_perspective(900px)_rotateX(8deg)] group-hover:[transform:translateX(-50%)_translateY(-6px)_perspective(900px)_rotateX(3deg)]"
      >
        <div className="relative h-full w-full overflow-hidden rounded-[3px] shadow-[0_30px_50px_-18px_rgba(0,0,0,0.9),0_0_0_1px_rgba(249,197,31,0.45),0_0_40px_-10px_rgba(249,197,31,0.35)]">
          {page ? <Image src={page} alt={b.title} fill sizes="(max-width: 640px) 60vw, 260px" loading="lazy" className="object-cover object-top" /> : <DrawnCover b={b} />}
          {/* paper sheen */}
          <span aria-hidden className="absolute inset-0 bg-gradient-to-br from-white/[0.10] via-transparent to-black/20" />
        </div>
      </div>
    </div>
  );
}

/** A Vishthaw brochure cover drawn in the site's own style, for brochures without a cover. */
export function DrawnCover({ b, className }: { b: Pick<BrochureListItem, 'title' | 'projectName' | 'layoutKey'>; className?: string }) {
  const layout = layoutById(b.layoutKey);
  const name = b.projectName || b.title;
  return (
    <div className={cn('absolute inset-0 overflow-hidden bg-[radial-gradient(120%_70%_at_50%_85%,#1a5a96_0%,#12385f_45%,#0d2844_100%)] [container-type:inline-size]', className)}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(rgba(249,197,31,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(249,197,31,0.06)_1px,transparent_1px)] bg-[size:8cqw_8cqw]" />
      <div aria-hidden className="absolute inset-[3.5%] border border-gold-400/35" />
      <div className="absolute inset-x-0 top-[9%] text-center">
        <p className="font-display text-[7.5cqw] leading-none tracking-[0.08em] text-gold-300">VISHTHAW</p>
        <p className="mx-auto mt-[3cqw] max-w-[88%] bg-gradient-to-b from-[#F9C51F] via-gold-300 to-[#F9C51F] bg-clip-text font-display text-[11cqw] uppercase leading-[1.05] text-transparent">
          {name}
        </p>
        <div aria-hidden className="mx-auto mt-[3.5cqw] flex items-center justify-center gap-[2cqw]">
          <i className="block h-px w-[14cqw] bg-gold-400" />
          <b className="block h-[1.8cqw] w-[1.8cqw] rotate-45 border border-gold-400" />
          <i className="block h-px w-[14cqw] bg-gold-400" />
        </div>
        <p className="mt-[3cqw] text-[3.4cqw] tracking-[0.42em] text-ivory-100/80">BROCHURE</p>
      </div>
      {layout ? (
        <div className="absolute inset-x-[6%] bottom-[9%] [transform:perspective(60cqw)_rotateX(42deg)_rotateZ(-14deg)]">
          <PlanChart layout={layout} theme="gold" bold />
        </div>
      ) : (
        <svg aria-hidden viewBox="0 0 100 70" className="absolute inset-x-[10%] bottom-[10%] w-[80%] [transform:perspective(60cqw)_rotateX(42deg)]">
          <g fill="rgba(249,197,31,0.08)" stroke="#f9c51f" strokeOpacity=".85" strokeWidth=".7">
            {Array.from({ length: 2 }).map((_, r) =>
              Array.from({ length: 6 }).map((__, c) => <rect key={`${r}-${c}`} x={4 + c * 15.5} y={4 + r * 37} width="14" height="25" />)
            )}
          </g>
          <line x1="0" y1="35" x2="100" y2="35" stroke="#f9c51f" strokeOpacity=".5" strokeWidth=".3" strokeDasharray="2 2" />
        </svg>
      )}
      <p className="absolute inset-x-0 bottom-[3.5%] text-center text-[2.6cqw] tracking-[0.3em] text-gold-300/70">LIVE · INVEST · GROW</p>
    </div>
  );
}
