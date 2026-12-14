import Image from '@/components/ui/Img';
import { cn } from '@/lib/utils/cn';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';

/**
 * Inner-page banner: light blue with the chevron texture, breadcrumb, a blue
 * title and intro on the left, and the page's picture on the right shown
 * whole inside a framed card (pass its width/height so it is never cropped).
 */
export function PageHeader({
  title,
  description,
  breadcrumb,
  image = '/img/home-hero.webp',
  imageSize = { w: 1672, h: 941 },
  imageAlt = "Aerial view of a Vishthaw Promoters villa plot layout at sunset, artist's impression",
  imageOnPhones = true,
  visual,
  children,
}: {
  title: string;
  description?: string;
  breadcrumb?: string;
  image?: string | null;
  imageSize?: { w: number; h: number };
  imageAlt?: string;
  /** false: the photo shows on computers only (phones go straight to the content below). */
  imageOnPhones?: boolean;
  /** A drawing to show on the right instead of a photo. */
  visual?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-sand-100 to-white pb-14 pt-[112px] sm:pb-20 lg:pt-[118px]">
      <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full border-[30px] border-navy-900/[0.04]" />
      <Container>
        <div className={image || visual ? 'grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14' : ''}>
          <div className="hero-rise max-w-3xl">
            {breadcrumb && (
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-charcoal-500">
                <Link href="/" className="transition-colors hover:text-brand-600">
                  Home
                </Link>
                <ChevronRight size={14} />
                <span className="font-medium text-gold-600">{breadcrumb}</span>
              </nav>
            )}
            <h1 className="h-display mt-4 text-navy-900">{title}</h1>
            <span aria-hidden className="mt-5 flex items-center gap-1.5">
              <span className="h-1 w-14 rounded-full bg-gold-500" />
              <span className="h-1 w-3 rounded-full bg-navy-900" />
            </span>
            {description && <p className="t-lead mt-5 max-w-2xl text-charcoal-700">{description}</p>}
            {children}
          </div>
          {visual && <div className="hero-in relative mx-auto w-full max-w-[560px] lg:mx-0 lg:justify-self-end">{visual}</div>}
          {!visual && image && (
            <div
              className={cn('hero-in relative mx-auto w-full max-w-[520px] lg:mx-0 lg:justify-self-end', !imageOnPhones && 'hidden lg:block')}
              style={{ animationDelay: 'calc(var(--splash-delay) + 0.1s)' }}
            >
              <div aria-hidden className="absolute -bottom-4 -right-4 left-8 top-8 rounded-[28px] bg-gradient-to-br from-navy-900 to-navy-950" />
              <div aria-hidden className="bg-dots-gold absolute -left-4 -top-4 h-20 w-20 rounded-lg" />
              <figure className="relative overflow-hidden rounded-[24px] border-[5px] border-white bg-white shadow-soft">
                <Image src={image} alt={imageAlt} width={imageSize.w} height={imageSize.h} priority={imageOnPhones} sizes="(min-width: 1024px) 520px, 100vw" className="h-auto w-full rounded-[19px]" />
              </figure>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
