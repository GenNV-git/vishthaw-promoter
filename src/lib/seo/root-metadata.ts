import type { Metadata, Viewport } from 'next';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, KEYWORDS, SITE_NAME, SITE_URL } from '@/lib/site-config';

/**
 * Site-wide SEO defaults. Each page sets its own short `title` (the template
 * adds "| Vishthaw Promoters") and `description`, plus a canonical path.
 *
 * Google Search Console: put the code from the "HTML tag" method in
 * NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION (just the content="..." value).
 */
export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'Real estate',
  formatDetection: { telephone: true, email: true, address: true },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/brand/vishthaw-icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: '/brand/og-image.jpg', width: 1200, height: 630, alt: 'Vishthaw Promoters - DTCP approved villa plots in Chengalpattu' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ['/brand/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  // The Search Console code from the previous website, so the property stays verified.
  verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || 'rxqGtCghstRy7p4vclvxNyx6uiz0u9wedws9_mtykQY' },
  other: { 'geo.region': 'IN-TN', 'geo.placename': 'Chengalpattu, Chennai' },
};

export const rootViewport: Viewport = {
  themeColor: '#0d2844',
  width: 'device-width',
  initialScale: 1,
};

const OG_IMAGE = { url: '/brand/og-image.jpg', width: 1200, height: 630, alt: 'Vishthaw Promoters - DTCP approved villa plots in Chengalpattu' };

/**
 * Builds a page's metadata: short title, description and canonical path.
 * (Next replaces openGraph/twitter as a whole, so the shared bits are repeated here.)
 */
export function pageMeta(title: string, description: string, path: string, image?: string): Metadata {
  // Google cuts titles at about 60 characters: long ones go without the brand suffix.
  const branded = `${title} | ${SITE_NAME}`;
  const full = branded.length <= 60 ? branded : title;
  const images = image ? [{ url: image, alt: title }] : [OG_IMAGE];
  return {
    title: full === branded ? title : { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'en_IN', siteName: SITE_NAME, title: full, description, url: path, images },
    twitter: { card: 'summary_large_image', title: full, description, images: images.map((i) => i.url) },
  };
}
