/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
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
