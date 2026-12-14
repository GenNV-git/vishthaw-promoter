import Image from '@/components/ui/Img';
import { IntroCleanup } from './IntroCleanup';

/** Hides the intro (and the hero's wait for it) once it has played. */
export const INTRO_DONE_CSS = '#vs-intro{display:none!important}:root{--splash-delay:0s!important}';

// Runs as the page is read, before the intro is painted: the intro plays on
// the first page of a visit only, so later pages in the same tab open straight away.
const FIRST_VISIT_CHECK = `try{if(sessionStorage.getItem('vsIntroSeen')){var s=document.createElement('style');s.id='vs-intro-done';s.textContent='${INTRO_DONE_CSS}';document.head.appendChild(s)}else{sessionStorage.setItem('vsIntroSeen','1')}}catch(e){}`;

/**
 * Opening logo intro: about one second on deep navy. The V mark settles in
 * with two gold rings, the VISHTHAW wordmark is drawn left to right with a
 * light sweep, the tagline rises, then the whole panel lifts away like a
 * curtain to show the page. Pure CSS (globals.css, "Opening logo intro"), so
 * it lifts even before the page's scripts have loaded.
 */
export function SiteIntro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: FIRST_VISIT_CHECK }} />
      <div id="vs-intro" className="vs-intro" aria-hidden="true">
        <span className="vs-intro-glow" />
        <div className="vs-intro-inner">
          <span className="vs-intro-markwrap">
            <span className="vs-intro-ring" />
            <span className="vs-intro-ring two" />
            <Image src="/brand/vishthaw-mark.webp" alt="" width={211} height={222} priority unoptimized className="vs-intro-mark" />
          </span>
          <span className="vs-intro-wordwrap">
            <Image src="/brand/vishthaw-wordmark-light.webp" alt="" width={466} height={132} priority unoptimized className="vs-intro-word" />
          </span>
          <p className="vs-intro-tag">
            Building Trust. <em>Creating Future.</em>
          </p>
        </div>
      </div>
      <IntroCleanup css={INTRO_DONE_CSS} />
    </>
  );
}
