import type { SiteSettings } from '@/lib/firebase/types';
import { BRANCH_OFFICE } from '@/lib/company';
import { AREA_SERVED, FACEBOOK_URL, SITE_NAME, SITE_TAGLINE, SITE_URL, absoluteUrl } from '@/lib/site-config';

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const e164 = (phone: string) => {
  const digits = phone.replace(/[^\d+]/g, '');
  if (digits.startsWith('+')) return digits;
  const d = digits.replace(/^0+/, '');
  return d.length === 10 ? `+91${d}` : d;
};

/** The business itself, as a local real-estate company, plus the website. */
export function organizationLd(settings: SiteSettings) {
  const c = settings.contact ?? {};
  const phones = (c.phones ?? []).filter(Boolean).map(e164);
  const social = settings.social ?? {};
  const sameAs = [...new Set([FACEBOOK_URL, social.facebook, social.instagram, social.linkedin, social.youtube].filter(Boolean))] as string[];
  // The office customers visit (GST Road) unless another address is saved in Admin.
  const street = c.address || BRANCH_OFFICE;
  const pin = street.match(/\b6\d{5}\b/)?.[0];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'RealEstateAgent',
      '@id': ORG_ID,
      name: SITE_NAME,
      url: SITE_URL,
      logo: absoluteUrl('/brand/vishthaw-icon-512.png'),
      image: absoluteUrl('/brand/og-image.jpg'),
      slogan: SITE_TAGLINE,
      foundingDate: '2008',
      description:
        'Vishthaw Promoters is a Chennai-based developer of DTCP approved residential villa plot layouts in Chengalpattu and across Tamil Nadu, since 2008.',
      ...(phones[0] ? { telephone: phones[0] } : {}),
      ...(c.email ? { email: c.email } : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: street,
        addressLocality: 'Chennai',
        addressRegion: 'Tamil Nadu',
        ...(pin ? { postalCode: pin } : {}),
        addressCountry: 'IN',
      },
      areaServed: AREA_SERVED.map((name) => ({ '@type': 'Place', name })),
      ...(phones.length
        ? {
            contactPoint: phones.map((telephone) => ({
              '@type': 'ContactPoint',
              telephone,
              contactType: 'sales',
              areaServed: 'IN',
              availableLanguage: ['Tamil', 'English'],
            })),
          }
        : {}),
      sameAs,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: 'en-IN',
      publisher: { '@id': ORG_ID },
    },
  ];
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

/** A plot layout, described as a place offered by the business. */
export function projectLd(
  p: { id: string; name: string; location?: string; description?: string; coverImage?: string },
  where?: { place: string; locality?: string; postalCode?: string; lat: number; lng: number; mapsUrl: string }
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Place',
    '@id': `${absoluteUrl(`/projects/${p.id}`)}#place`,
    name: `${p.name} by ${SITE_NAME}`,
    url: absoluteUrl(`/projects/${p.id}`),
    ...(p.description ? { description: p.description.slice(0, 500) } : {}),
    ...(p.coverImage ? { image: p.coverImage.startsWith('http') ? p.coverImage : absoluteUrl(p.coverImage) } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: where?.locality || where?.place || p.location || 'Chengalpattu',
      ...(where?.postalCode ? { postalCode: where.postalCode } : {}),
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    ...(where
      ? { geo: { '@type': 'GeoCoordinates', latitude: where.lat, longitude: where.lng }, hasMap: where.mapsUrl }
      : {}),
  };
}
