/**
 * META-PIXEL - the Meta (Facebook / Instagram) Pixel on every public page.
 *
 * This is Meta's own base code for pixel 676194512128197, the pixel the
 * previous vishthawpromoter.com used (Events Manager -> Data sources ->
 * Set up -> Install code manually). It is plain
 * HTML in the page, like the Google tag, so it loads from the first byte and
 * Meta's Pixel Helper / "Test events" can see it.
 *
 * The base code sends one PageView when the page first loads. Moving between
 * pages inside the website does not reload the page, so MetaPixelPageViews
 * sends a PageView for each of those too. Lead / Contact events are sent from
 * lib/analytics.ts (no names or phone numbers are ever sent to Meta).
 *
 * Optional override in Vercel -> Settings -> Environment Variables:
 *   NEXT_PUBLIC_META_PIXEL_ID = another pixel's number
 * Admin pages have their own layout and are never tracked.
 */
import { LOAD_LATER } from './load-later';

const fromEnv = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
export const META_PIXEL_ID = fromEnv && /^\d{10,20}$/.test(fromEnv) ? fromEnv : '676194512128197';

// Meta's standard snippet, except fbevents.js is added after the page has loaded (load-later.ts).
const BASE = `${LOAD_LATER}
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];vsLoadLater(v)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`;

export function MetaPixel() {
  return (
    <>
      <script id="meta-pixel" dangerouslySetInnerHTML={{ __html: BASE }} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          alt=""
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
