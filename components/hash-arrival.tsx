"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

// Arriving at a page with a #hash whose target streams in after the page (the
// item page's #request: the request box reads the session). Next scrolls to
// the hash when it commits the navigation and gives up when the target isn't
// there yet; a load or a reload of the URL fares the same. This waits for the
// target (10 seconds at most), then does what a link within the page does
// (components/mobile/nav-effects.tsx): scrolls it into view (instant under
// Reduce Motion; not at all when it is in full view already) and moves focus
// to it, unless something on screen has focus by then (a dialog). The target
// takes focus by itself (tabIndex={-1} in its own markup: nothing is added
// here, so hydration never meets an attribute it didn't render).
// Nothing moves once the person has scrolled, tapped, clicked or pressed a
// key since arriving, and an arrival is handled once: the page shown again by
// Back keeps the place it had. On a load the page may have been scrolled
// before this code could run (a slow connection, or the browser putting a
// reloaded page back where it was): then focus moves without scrolling.
// Only this page's elements count (pages visited before stay in the
// document, hidden): the target is looked up in the element around this one.

const WAIT_MS = 10_000;
const INPUT = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
const noSubscribe = () => () => {};

export function HashArrival() {
  const marker = useRef<HTMLSpanElement>(null);
  // Kept while the page is hidden and shown again (and through a development
  // remount): set once the arrival has scrolled, given way or timed out.
  const done = useRef(false);
  // Mounted by the page load (hydration: the server snapshot), not by a link. Taken from the first render only.
  const hydrating = useSyncExternalStore(noSubscribe, () => false, () => true);
  const atLoad = useRef(hydrating);

  useEffect(() => {
    const page = marker.current?.parentElement;
    const id = hashId();
    if (done.current || !page || !id) return;
    const keepPlace = atLoad.current && scrolled(page);
    let frame = 0;
    const finish = () => {
      done.current = true;
      stop();
    };
    const find = () => {
      const el = page.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      // Rendered: not inside a part of the page that is still hidden.
      if (!el || el.getClientRects().length === 0 || frame) return;
      // The next frame: whatever streamed in with it is laid out by then.
      frame = requestAnimationFrame(() => {
        finish();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!keepPlace && !inView(el)) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        // Focus left with the page before (some browsers leave it on the hidden link), or there was none
        // yet; never taken from something on screen that holds it (a dialog).
        const active = document.activeElement;
        if (!active || active === document.body || !shown(active)) el.focus({ preventScroll: true });
      });
    };
    const observer = new MutationObserver(find);
    const timer = window.setTimeout(finish, WAIT_MS);
    function stop() {
      observer.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      for (const type of INPUT) window.removeEventListener(type, finish, true);
    }
    for (const type of INPUT) window.addEventListener(type, finish, { capture: true, passive: true });
    observer.observe(page, { childList: true, subtree: true });
    find();
    return stop;
  }, []);

  return <span ref={marker} hidden />;
}

/** Scrolled already: the page, or anything that scrolls it. */
function scrolled(el: Element) {
  for (let n: Element | null = el; n; n = n.parentElement) if (n.scrollTop > 0) return true;
  return window.scrollY > 0;
}

function shown(el: Element) {
  return typeof el.checkVisibility === "function" ? el.checkVisibility() : el.getClientRects().length > 0;
}

/** Already in full view, under no bar (the side column on a wide screen): nothing to scroll. */
function inView(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  return r.top >= 0 && r.bottom <= window.innerHeight && [r.top + 2, r.bottom - 2].every((y) => el.contains(document.elementFromPoint(x, y)));
}

function hashId() {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "";
  }
}
