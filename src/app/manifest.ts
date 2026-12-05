import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vishthaw Promoters',
    short_name: 'Vishthaw Promoters',
    description: 'DTCP approved villa plots in Chengalpattu, from Vishthaw Promoters.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d2844',
    theme_color: '#0d2844',
    icons: [
      { src: '/brand/vishthaw-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/brand/vishthaw-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
