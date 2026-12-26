import {
  FounderCta,
  FounderHero,
  FounderInsights,
  FounderJourney,
  FounderMomentsGallery,
  FounderPrinciples,
  FounderStory,
} from '@/components/founder/FounderSections';
import { JsonLd } from '@/components/seo/JsonLd';
import { FOUNDER, FOUNDER_INSTAGRAM } from '@/lib/founder';
import { absoluteUrl } from '@/lib/site-config';
import { pageMeta } from '@/lib/seo/root-metadata';
import { FOUNDER_ID, ORG_ID, breadcrumbLd } from '@/lib/seo/structured-data';

export const metadata = pageMeta(
  `${FOUNDER.name} – Founder of Vishthaw Promoters`,
  `${FOUNDER.name} founded Vishthaw Promoters in 2008 and has delivered 33+ projects for 2,500+ families around Chengalpattu. Watch his real estate insights.`,
  '/founder',
  FOUNDER.photo
);

/** The founder's personal page: story, journey, Instagram insights and moments. */
export default function FounderPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about' }, { name: 'Founder', path: '/founder' }])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          '@id': FOUNDER_ID,
          name: FOUNDER.name,
          jobTitle: FOUNDER.role,
          worksFor: { '@id': ORG_ID },
          image: absoluteUrl(FOUNDER.photo),
          url: absoluteUrl('/founder'),
          sameAs: [FOUNDER_INSTAGRAM],
        }}
      />
      <FounderHero />
      <FounderStory />
      <FounderJourney />
      <FounderInsights />
      <FounderPrinciples />
      <FounderMomentsGallery />
      <FounderCta />
    </>
  );
}
