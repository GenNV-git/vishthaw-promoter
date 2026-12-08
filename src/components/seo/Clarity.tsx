/**
 * MICROSOFT-CLARITY - session recordings and heatmaps, the same project
 * (utlmiopzlc) the previous vishthawpromoter.com used.
 * Override with NEXT_PUBLIC_CLARITY_ID, or set it to "off" to remove it.
 * Admin pages have their own layout and are never tracked.
 */
import { LOAD_LATER } from './load-later';

const fromEnv = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();
const CLARITY_ID = fromEnv === 'off' ? null : fromEnv && /^[a-z0-9]{6,16}$/i.test(fromEnv) ? fromEnv : 'utlmiopzlc';

export function Clarity() {
  if (!CLARITY_ID) return null;
  // Microsoft's snippet, with the tag script added after the page has loaded (load-later.ts).
  const code = `${LOAD_LATER}(function(c,a,i){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};vsLoadLater("https://www.clarity.ms/tag/"+i);})(window,"clarity","${CLARITY_ID}");`;
  return <script id="ms-clarity" dangerouslySetInnerHTML={{ __html: code }} />;
}
