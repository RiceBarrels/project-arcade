"use client";

import { useLayoutEffect, useRef } from "react";
import { BarFrame } from "@/components/mobile/top-bar";
import { VIEW_EVENT } from "./map-motion";
import { viewTopOf } from "./motion";
import { CatalogueSearch } from "./search-box";

/** Phones: the bar sits over the top of the scrolling content area; from md up there is nothing to dock. */
const PHONE = "(width < 48rem)";
const IDS = { band: "home-q", dock: "home-q-dock" } as const;

/**
 * The element the page scrolls in: the content area on phones (layout.tsx), the page from md up. Named, not
 * found by its overflow: while the full-screen map holds the page its overflow is hidden, and a search for
 * auto/scroll would then pick the document and never hear the content area scroll again.
 */
function scrollerOf(): Element {
  const app = document.querySelector("[data-app-scroll]");
  return app && window.matchMedia(PHONE).matches ? app : (document.scrollingElement ?? document.documentElement);
}

/**
 * Home's search on phones (the band under the top bar). Once it has scrolled
 * under the bar it docks there: a copy rises into the bar from its lower
 * edge while the site name rises out of the way, and "My queue" folds to its
 * icon to make room; scrolling back reverses all three along the same path
 * (globals.css, Home search docking: the BodyHeader dock's motion and its
 * Reduce Motion fade). The copy is the same search form (the same words,
 * hidden filters and view), so Enter in either searches the same way.
 * - One field at a time for everyone: the one not in use is inert and hidden
 *   from screen readers (no second search landmark).
 * - Words typed in one go with it to the other when they swap.
 * - While either field has focus nothing swaps (a field under focus never
 *   jumps away, and the iOS keyboard stays with it); it settles on blur.
 * - Painted on the elements directly (no render), before the frame is drawn:
 *   on the first frame, and when Home is shown again (Back: Next keeps it
 *   mounted and hidden meanwhile), it is in its state at once, without
 *   motion (data-dock-instant). Desktop: never docks.
 * - While the Map tab is chosen (catalogue-tabs.tsx: from the tap, as its
 *   panel slides in, until the tap back), the band is under the map: the
 *   search is docked in the bar the whole time, and docks or comes back on the
 *   tap itself, in the same moment as the slide.
 */
export function HomeSearch() {
  const root = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = root.current;
    const el = band.current;
    const copy = dock.current;
    if (!box || !el || !copy) return;
    const phone = window.matchMedia(PHONE);
    // The scroller changes across 48rem (phones: [data-app-scroll]; wider: the page): found again then.
    let scroller = scrollerOf();
    const field = (id: string) => document.getElementById(id) as HTMLInputElement | null;
    let docked = false;
    let hidden = false;
    let settle = 0;

    const paint = () => {
      box.toggleAttribute("data-search-docked", docked);
      el.inert = docked;
      if (docked) el.setAttribute("aria-hidden", "true");
      else el.removeAttribute("aria-hidden");
      copy.toggleAttribute("data-docked", docked);
      copy.inert = !docked;
      if (docked) copy.removeAttribute("aria-hidden");
      else copy.setAttribute("aria-hidden", "true");
      // Only while docked does it travel with page transitions (globals.css, .bar-item).
      copy.style.viewTransitionName = docked ? "bar-search" : "";
    };
    /** In its state at once (no motion) for this frame and the next. */
    const instantly = () => {
      box.setAttribute("data-dock-instant", "");
      cancelAnimationFrame(settle);
      settle = requestAnimationFrame(() => (settle = requestAnimationFrame(() => box.removeAttribute("data-dock-instant"))));
    };
    /** The Map tab is chosen (on this page, shown: not one Next keeps hidden). */
    const mapOpen = () => (document.querySelector('[data-catalogue-view="map"]')?.getClientRects().length ?? 0) > 0;
    /** Under the bar: the band's search has gone above the visible area's top edge (the bar's lower edge), or the map covers it. */
    const under = () => phone.matches && (mapOpen() || el.getBoundingClientRect().bottom <= viewTopOf(scroller) + 1);
    const apply = () => {
      // Hidden (Home kept mounted while another page shows): nothing to measure; it is set again on return.
      if (el.getClientRects().length === 0) {
        hidden = true;
        return;
      }
      if (hidden) {
        hidden = false;
        instantly();
      }
      const active = document.activeElement;
      if (active === field(IDS.band) || active === field(IDS.dock)) return;
      const next = under();
      if (next === docked) return;
      // The words go with the field that takes over.
      const from = field(next ? IDS.band : IDS.dock);
      const to = field(next ? IDS.dock : IDS.band);
      if (from && to && from.value !== to.value) to.value = from.value;
      docked = next;
      paint();
    };

    instantly();
    apply();
    paint();
    scroller.addEventListener("scroll", apply, { passive: true });
    const resize = new ResizeObserver(apply);
    const onPhone = () => {
      scroller.removeEventListener("scroll", apply);
      resize.unobserve(scroller);
      scroller = scrollerOf();
      scroller.addEventListener("scroll", apply, { passive: true });
      resize.observe(scroller);
      apply();
    };
    phone.addEventListener("change", onPhone);
    // The Map tab opened or closed (catalogue-tabs.tsx).
    window.addEventListener(VIEW_EVENT, apply);
    // Leaving a field lets a swap that waited happen.
    const onBlur = () => requestAnimationFrame(apply);
    box.addEventListener("focusout", onBlur);
    // A size change, and Home shown again after another page (hidden -> shown): measured before the frame is drawn.
    resize.observe(scroller);
    resize.observe(el);
    return () => {
      cancelAnimationFrame(settle);
      scroller.removeEventListener("scroll", apply);
      phone.removeEventListener("change", onPhone);
      window.removeEventListener(VIEW_EVENT, apply);
      box.removeEventListener("focusout", onBlur);
      resize.disconnect();
    };
  }, []);

  return (
    <div ref={root} data-home-search="" data-dock-instant="">
      <div ref={band}>
        <CatalogueSearch id={IDS.band} />
      </div>
      {/* The docked copy, over the bar's row (its own background is the bar's). Room is kept at the end for
          two round buttons: "My queue" folded to its icon, and Me (44px each, and the bar's gap before each).
          Docked state painted by the effect above. */}
      <BarFrame transparent className="fixed inset-x-0 top-0 z-40 md:hidden">
        <div
          ref={dock}
          data-dock=""
          inert
          aria-hidden
          className="me-28 min-w-0 flex-1 [view-transition-class:bar-item] data-docked:pointer-events-auto"
        >
          <CatalogueSearch id={IDS.dock} />
        </div>
      </BarFrame>
    </div>
  );
}
