/**
 * MICROSOFT-CLARITY - session recordings and heatmaps, the same project
 * (utlmiopzlc) the previous vishthawpromoter.com used.
 * Override with NEXT_PUBLIC_CLARITY_ID, or set it to "off" to remove it.
 * Admin pages have their own layout and are never tracked.
 */
const fromEnv = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();
const CLARITY_ID = fromEnv === 'off' ? null : fromEnv && /^[a-z0-9]{6,16}$/i.test(fromEnv) ? fromEnv : 'utlmiopzlc';

export function Clarity() {
  if (!CLARITY_ID) return null;
  const code = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`;
  return <script id="ms-clarity" dangerouslySetInnerHTML={{ __html: code }} />;
}
