/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Photos are ready-made static copies (scripts/image-variants.mjs), picked
    // by src/lib/image-loader.ts, rather than resized by the server per request.
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: [640, 750, 828, 1080, 1600, 2400],
    imageSizes: [256, 384, 512],
    // Firebase Cloud Storage serves all project/brochure imagery.
    remotePatterns: [
      { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
      { protocol: 'https', hostname: 'storage.googleapis.com' },
      // Free Unsplash photos used on the Amenities page cards.
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  /*
   * Addresses from the previous vishthawpromoter.com, sent to their new
   * pages so Google results, saved links and ad campaigns keep working.
   */
  /*
   * Photos, logos and brochure pages: browsers keep them for a day and keep
   * using them for a week while checking for a newer copy in the background,
   * so pages opened again show their photos at once.
   */
  async headers() {
    const cache = [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }];
    return [
      ...['/v/:path*', '/img/:path*', '/brand/:path*', '/brochures/:path*'].map((source) => ({ source, headers: cache })),
      // The *.vercel.app copies of the site stay out of Google; only the real domain is indexed.
      {
        source: '/:path*',
        has: [{ type: 'host', value: '(?<vercelhost>.+\\.vercel\\.app)' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/green-paradise', destination: '/projects/green-paradise', permanent: true },
      { source: '/villa-plots-for-sale-in-chengalpattu', destination: '/projects/green-paradise', permanent: true },
      { source: '/villa-plots-for-sale-in-chengalpattu/:slug*', destination: '/projects/green-paradise', permanent: true },
      { source: '/our-story', destination: '/about', permanent: true },
      { source: '/tools/home-loan-emi-calculator', destination: '/emi-calculator', permanent: true },
      { source: '/calculators', destination: '/tools', permanent: true },
      { source: '/leader-ship', destination: '/about#leadership', permanent: true },
      { source: '/completed-projects', destination: '/projects', permanent: true },
      { source: '/blog', destination: '/', permanent: false },
      { source: '/terms', destination: '/privacy', permanent: false },
      { source: '/thank-you', destination: '/', permanent: false },
    ];
  },
};
export default nextConfig;
