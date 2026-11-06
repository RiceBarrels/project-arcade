"use client";

import { useLayoutEffect, useRef } from "react";

const BARS = "[data-sticky-bar]";

/** The tallest sticky bar on screen into --sticky-bar-h, or nothing when none is shown. */
function measure() {
  let h = 0;
  for (const bar of document.querySelectorAll<HTMLElement>(BARS)) {
    if (bar.getClientRects().length > 0) h = Math.max(h, bar.getBoundingClientRect().height);
  }
  const root = document.documentElement.style;
  if (h > 0) root.setProperty("--sticky-bar-h", `${Math.ceil(h)}px`);
  else root.removeProperty("--sticky-bar-h");
}

/**
 * Put inside a bar stuck to the bottom of what scrolls (data-sticky-bar: the
 * item page's request bar, the listing form's step bar). Keeps --sticky-bar-h
 * at that bar's height while it is on screen, and the scroll padding at the
 * bottom (app/globals.css) uses it, so a control the keyboard focuses, or a
 * target scrolled to, is never left under the bar (WCAG 2.4.11; 4号's review,
 * 2026-11-06). The tallest bar shown counts: Next keeps pages visited before,
 * hidden, with bars of their own. Renders nothing.
 */
export function StickyBarRoom() {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const bar = ref.current?.closest<HTMLElement>(BARS);
    if (!bar) return;
    // Hidden (its page kept hidden, a sent request, a wider screen) or shown again: its size changes.
    const sized = new ResizeObserver(measure);
    sized.observe(bar);
    measure();
    return () => {
      sized.disconnect();
      // Once the bar has left the page.
      queueMicrotask(measure);
    };
  }, []);
  return <span ref={ref} hidden />;
}
