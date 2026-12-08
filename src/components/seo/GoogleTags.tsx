/**
 * GOOGLE-TAGS - the Google tag (Google Analytics 4) on every public page.
 *
 * This is Google's own "Install manually" snippet for the Vishthaw
 * Promoters property, with the Measurement ID G-62XQPC6VC5 built in, plus
 * the Tag Manager container GTM-59LK58K6 - the same two tags the previous
 * vishthawpromoter.com loaded, so reports carry on without a gap. It is plain
 * HTML in the page (React moves the loader into <head>), so it is in the page
 * from the first byte and Google's "Test your website" check can see it.
 *
 * Optional overrides in Vercel -> Settings -> Environment Variables:
 *   NEXT_PUBLIC_GA_ID          = G-XXXXXXXXXX  (use a different GA4 property)
 *   NEXT_PUBLIC_GTM_ID         = GTM-XXXXXXX   (another container, or "off")
 *   NEXT_PUBLIC_GOOGLE_ADS_ID  = AW-XXXXXXXXX  (only for Google Ads conversions)
 * Only one tag is ever loaded per ID, so nothing is counted twice.
 * Admin pages have their own layout and are never tracked.
 */
import { LOAD_LATER } from './load-later';

const valid = (id: string | undefined, re: RegExp) => (id && re.test(id.trim()) ? id.trim() : undefined);

const GA_ID = valid(process.env.NEXT_PUBLIC_GA_ID, /^G-[A-Z0-9]+$/i) ?? 'G-62XQPC6VC5';
// Set NEXT_PUBLIC_GTM_ID=off to stop loading Tag Manager.
const GTM_ENV = process.env.NEXT_PUBLIC_GTM_ID?.trim();
const GTM_ID = GTM_ENV === 'off' ? undefined : valid(GTM_ENV, /^GTM-[A-Z0-9]+$/i) ?? 'GTM-59LK58K6';
const ADS_ID = valid(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID, /^AW-[0-9]+$/i);

// Google's snippets: gtag.js for Analytics/Ads, gtm.js for Tag Manager...
const GTAG_IDS = [GA_ID, ADS_ID].filter((v, i, a): v is string => !!v && a.indexOf(v) === i);
// ...and the init (window.gtag is what lib/analytics.ts sends events with).
// GA4 counts page changes inside the site itself (enhanced measurement).
const INIT = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
${GTAG_IDS.map((id) => `gtag('config', '${id}');`).join('\n')}${GTM_ID ? "\ndataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});" : ''}`;

const LATER = `\n${LOAD_LATER}\n${[
  GTAG_IDS[0] && `vsLoadLater('https://www.googletagmanager.com/gtag/js?id=${GTAG_IDS[0]}');`,
  GTM_ID && `vsLoadLater('https://www.googletagmanager.com/gtm.js?id=${GTM_ID}');`,
]
  .filter(Boolean)
  .join('\n')}`;

export function GoogleTags() {
  return (
    <>
      {/* the queue starts at once; the libraries load after the page (see load-later.ts) */}
      <script id="google-tag-init" dangerouslySetInnerHTML={{ __html: INIT + LATER }} />
      {GTM_ID && (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
            title="Google Tag Manager"
          />
        </noscript>
      )}
    </>
  );
}
