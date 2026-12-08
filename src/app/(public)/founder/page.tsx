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

export const metadata = pageMeta(
  `${FOUNDER.name} – Founder of Vishthaw Promoters`,
  `${FOUNDER.name} founded Vishthaw Promoters in 2008 and has delivered 20+ DTCP approved layouts for 2,000+ families around Chengalpattu. Watch his real estate insights.`,
  '/founder',
  FOUNDER.photo
);

/** The founder's personal page: story, journey, Instagram insights and moments. */
export default function FounderPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: FOUNDER.name,
          jobTitle: FOUNDER.role,
          worksFor: { '@type': 'Organization', name: 'Vishthaw Promoters', url: absoluteUrl('/') },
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
