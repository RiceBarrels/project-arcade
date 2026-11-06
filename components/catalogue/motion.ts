// Small helpers for the catalogue's own motion (./sortable-grid.tsx, ./home-shelves.tsx): Web Animations driven
// by the Motion tokens in app/globals.css.

/** A CSS time ("515ms", or "0.515s" as a registered <time> computes) in milliseconds; NaN if it isn't one. */
export function msOf(value: string) {
  const v = value.trim();
  return v.endsWith("ms") ? parseFloat(v) : v.endsWith("s") ? parseFloat(v) * 1000 : NaN;
}

/**
 * Where a scroller's visible area starts on screen: its top, below whatever bar the content runs
 * under there (its scroll-padding-top: the phone top bar on [data-app-scroll], the desktop's sticky
 * header on the page; app/globals.css).
 */
export function viewTopOf(scroller: Element): number {
  const pad = parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
  return (scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top) + pad;
}

/** The element the page scrolls in (phones: [data-app-scroll]), else the document's. */
export function scrollerOf(el: Element): Element {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const o = getComputedStyle(n).overflowY;
    if ((o === "auto" || o === "scroll") && n.scrollHeight > n.clientHeight) return n;
  }
  return document.scrollingElement ?? document.documentElement;
}
