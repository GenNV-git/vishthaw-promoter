import type { Metadata } from 'next';
import localFont from 'next/font/local';

import { rootMetadata, rootViewport } from '@/lib/seo/root-metadata';
import './globals.css';

/*
 * Fonts are bundled with the site (src/app/fonts, SIL Open Font License),
 * so builds never depend on Google Fonts being reachable.
 *  - EB Garamond: a classic Garamond serif for headings, navigation and
 *    numbers (regular for titles, italic for the gold accent lines).
 *  - Inter: clean, easy-to-read text for paragraphs, buttons and labels.
 */
const garamond = localFont({
  src: [
    { path: './fonts/eb-garamond-latin-wght-normal.woff2', weight: '400 800', style: 'normal' },
    { path: './fonts/eb-garamond-latin-wght-italic.woff2', weight: '400 800', style: 'italic' },
  ],
  variable: '--font-display',
  display: 'swap',
  fallback: ['Garamond', 'Georgia', 'serif'],
});

const inter = localFont({
  src: [{ path: './fonts/inter-latin-wght-normal.woff2', weight: '300 800', style: 'normal' }],
  variable: '--font-body',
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
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${garamond.variable} ${inter.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
