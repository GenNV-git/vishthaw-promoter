import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/layout/PageHeader';
import { getSiteSettings } from '@/lib/firebase/content';
import { isFirebaseConfigured } from '@/lib/firebase/client';
import type { SiteSettings } from '@/lib/firebase/types';
import { pageMeta } from '@/lib/seo/root-metadata';
import { VisitOptOut } from '@/components/seo/VisitOptOut';

export const revalidate = 300;

export const metadata = pageMeta(
  'Privacy Policy',
  'How Vishthaw Promoters collects, uses and protects the information you share through enquiries, calls and visits to this website.',
  '/privacy'
);

export default async function PrivacyPage() {
  let settings: SiteSettings | null = null;
  if (isFirebaseConfigured) {
    settings = await getSiteSettings().catch(() => null);
  }
  const email = settings?.contact?.email;

  return (
    <>
      <PageHeader breadcrumb="Privacy Policy" title="Privacy Policy" image={null} description="How Vishthaw Promoters collects, uses and protects your information." />
      <section className="bg-ivory-100 py-20">
        <Container className="max-w-3xl">
          <div className="space-y-8 text-charcoal-700">
            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-900">
                What we collect
              </h2>
              <p className="mt-3">
                When you request access to a project brochure we collect your
                mobile number. When you submit an enquiry or contact form we
                collect your name, mobile number, and optionally your email
                address, chosen project and message.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-900">
                Why we collect it
              </h2>
              <p className="mt-3">
                Your mobile number is used to give you access to the brochure you
                requested and to allow our team to respond to your interest with
                relevant property information. We do not sell your information,
                and we do not share it with third parties for their own marketing.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-900">
                Brochure activity
              </h2>
              <p className="mt-3">
                So that our team can follow up helpfully, we record which
                brochures are opened, which pages are viewed, how long a brochure
                is actively being read, and whether it was downloaded. Time spent
                is only counted while the brochure is actually visible on your
                screen. This activity is linked to the mobile number you provided.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-900">
                Visits to this website
              </h2>
              <p className="mt-3">
                When you visit, our website records your IP address, the approximate
                city, state, PIN code and country that your internet provider&apos;s
                address points to (worked out by our hosting provider, Vercel, from
                the IP address), the pages you view, how you found us (for example a
                Google search or an Instagram link), and whether you are on a phone or
                a computer. A small cookie (<code>vs_vid</code>) with a random number
                lets us recognise a returning visit; cookies do not hold your IP
                address or location. We do not learn your name or phone number this
                way.
              </p>
              <p className="mt-3">
                We use this to understand which places and channels our visitors come
                from, and, if you send us an enquiry, it is kept with your enquiry so
                our team can help you better. Visit records can be seen only by
                authorised Vishthaw Promoters staff and are deleted automatically after 30
                days.
              </p>
              <VisitOptOut />
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-900">
                Distance from you
              </h2>
              <p className="mt-3">
                If you tap &ldquo;How far is it from me?&rdquo; on a project page, your
                browser first asks whether to share your location. If you allow
                it, your location is used once to work out the road distance and
                drive time: it is rounded to about 100 metres and sent to
                openrouteservice (HeiGIT, Heidelberg, Germany), which calculates
                the route on OpenStreetMap roads. You can type a town instead of
                sharing your location.
              </p>
              <p className="mt-3">
                We never store your exact location. We keep only the town and the
                distance, without your name or number, to understand where our
                visitors come from. Your browser remembers the result for 30
                days; if you send us an enquiry in that time, the town and
                distance are included with it so our team can plan your site
                visit.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-900">
                How it is protected
              </h2>
              <p className="mt-3">
                Your information is stored in Google Firebase and in a private
                Google Sheet used by our sales team. Mobile numbers are
                never shown publicly, never included in page addresses, and cannot
                be read by other visitors to this website. Access is restricted to
                authorised Vishthaw Promoters staff.
              </p>
              <p className="mt-3">
                We use Google Analytics and the Meta (Facebook / Instagram) Pixel to
                count visits and to see which of our ads bring enquiries. They record
                the pages you open and actions such as sending an enquiry or tapping
                Call. Your name and mobile number are never sent to Google or Meta.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-900">Your choices</h2>
              <p className="mt-3">
                You may ask us to delete the information we hold about you at any
                time
                {email ? (
                  <>
                    {' '}
                    by writing to{' '}
                    <a
                      href={`mailto:${email}`}
                      className="text-brand-600 underline underline-offset-2"
                    >
                      {email}
                    </a>
                  </>
                ) : null}
                . We will remove your lead record and associated brochure activity.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
