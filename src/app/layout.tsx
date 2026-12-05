import type { Metadata } from 'next';
import localFont from 'next/font/local';

import { rootMetadata, rootViewport } from '@/lib/seo/root-metadata';
import './globals.css';

/*
 * Fonts are bundled with the site (src/app/fonts, SIL Open Font License),
 * so builds never depend on Google Fonts being reachable.
 *  - Jost: a geometric, Futura-style face that matches the Vishthaw logo.
 *  - Inter: easy-to-read body text.
 */
const jost = localFont({
  src: [
    { path: './fonts/jost-latin-wght-normal.woff2', weight: '300 800', style: 'normal' },
    { path: './fonts/jost-latin-wght-italic.woff2', weight: '300 800', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
});

const inter = localFont({
  src: [{ path: './fonts/inter-latin-wght-normal.woff2', weight: '300 800', style: 'normal' }],
  variable: '--font-body',
  display: 'swap',
});

/** Playfair Display: a classic high-contrast serif for project names and premium titles. */
const playfair = localFont({
  src: [
    { path: './fonts/playfair-display-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/playfair-display-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/playfair-display-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/playfair-display-latin-500-italic.woff2', weight: '500', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
});

// SEO defaults for the whole site live in lib/seo/root-metadata.ts.
export const metadata: Metadata = rootMetadata;
export const viewport = rootViewport;

/**
 * Root layout holds ONLY <html>/<body> and fonts.
 * Public chrome (navbar/footer) lives in (public)/layout.tsx so the admin
 * dashboard doesn't inherit it — a nested layout adds to the root, it cannot
 * remove parts of it.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${jost.variable} ${inter.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
