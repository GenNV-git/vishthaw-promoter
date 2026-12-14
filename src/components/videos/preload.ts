/**
 * When to load the video players.
 *
 * The players load straight after the page opens - as soon as the page has
 * loaded, and in any case no more than 1.2 s after it appears - so a tap plays
 * at once. Visitors who have asked their phone to save data (or are on a very
 * slow connection) are skipped: for them a player loads when it is tapped.
 */
export function canPreload(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !(c?.saveData || (c?.effectiveType && /(^|-)2g$/.test(c.effectiveType)));
}

export function soon(cb: () => void): () => void {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    cb();
  };
  if (document.readyState === 'complete') {
    const t = window.setTimeout(run, 0);
    return () => {
      done = true;
      window.clearTimeout(t);
    };
  }
  window.addEventListener('load', run, { once: true });
  const cap = window.setTimeout(run, 1200);
  return () => {
    done = true;
    window.removeEventListener('load', run);
    window.clearTimeout(cap);
  };
}
