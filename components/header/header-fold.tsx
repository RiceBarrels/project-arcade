"use client";

import { useLayoutEffect, useRef } from "react";

/** How far the person scrolls one way before the category row folds away or comes back. */
const TRAVEL_PX = 12;
/** How long after a wheel turn, a touch move or a scrolling key the scrolling still counts as theirs. */
const INPUT_MS = 500;
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

/**
 * The sticky desktop header's category row folding away (owner, 2026-11-06),
 * and --site-header-h (app/globals.css, Desktop header) kept at the height of
 * the header as it shows. Renders nothing; site-header.tsx has the parts.
 *
 * - Scrolling down (the person's own: wheel, touch, scrolling keys, the
 *   scroll bar) folds the category row up under the first row; scrolling up
 *   brings it back. Near the top of the page it is always there.
 * - Only transform and opacity move (the row, and the glass behind both rows
 *   with it); the header keeps its full height in the page, so nothing below
 *   it moves and the scroll position never jumps. Nothing moves under Reduce
 *   Motion: the row just goes and comes back.
 * - Scrolls the person didn't make (a link to a spot on the page, focus moving
 *   to something off screen, the browser's own Back) leave it as it is, so
 *   the scroll padding they were aimed with stays right: a target never ends
 *   up under a row that came back on the way.
 * - Keyboard focus moving into the category row brings it back, and keeps it
 *   there while focus stays in it.
 * - --site-header-h: the first row's height while folded, the whole header's
 *   otherwise, so the page's scroll padding and the sticky side columns below
 *   follow it. --site-header-fold: how far the row folds.
 * - It follows whichever scrolls: the page, or the content area on the
 *   messages pages (globals.css), which only scrolls on a short screen.
 */
export function HeaderFold() {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const header = ref.current?.closest("header");
    const top = header?.querySelector<HTMLElement>("[data-header-top]");
    const fold = header?.querySelector<HTMLElement>("[data-header-fold]");
    if (!header || !top || !fold) return;
    const root = document.documentElement;
    const desktop = window.matchMedia("(width >= 48rem)");
    const area = header.closest<HTMLElement>("[data-app-scroll]");
    let folded = false;
    let full = 0;
    let first = 0;

    const publish = () => {
      if (full <= 0) {
        root.style.removeProperty("--site-header-h");
        root.style.removeProperty("--site-header-fold");
        return;
      }
      root.style.setProperty("--site-header-fold", `${full - first}px`);
      root.style.setProperty("--site-header-h", `${folded ? first : full}px`);
    };
    const measure = () => {
      full = Math.ceil(header.getBoundingClientRect().height);
      first = Math.ceil(top.getBoundingClientRect().height);
      publish();
    };
    const setFolded = (next: boolean) => {
      if (next === folded) return;
      folded = next;
      header.toggleAttribute("data-folded", next);
      publish();
    };
    const keyboardIn = () => {
      const el = document.activeElement;
      return !!el && fold.contains(el) && el.matches(":focus-visible");
    };

    // The person's own scrolling.
    let inputAt = -Infinity;
    let holding = false;
    const theirs = () => holding || performance.now() - inputAt < INPUT_MS;
    const onInput = () => {
      inputAt = performance.now();
    };
    const onKey = (e: KeyboardEvent) => {
      const el = e.target instanceof HTMLElement ? e.target : null;
      if (!SCROLL_KEYS.has(e.key) || el?.isContentEditable || el?.closest("input, textarea, select, [role=listbox], [role=menu], [role=slider]")) return;
      onInput();
    };
    // The scroll bar: a press on the page itself (no element under it), held while dragging.
    const onDown = (e: PointerEvent) => {
      if (e.target === root || e.target === area) holding = true;
    };
    const onUp = () => {
      if (holding) onInput();
      holding = false;
    };

    let source: Element | null = null;
    let lastY = 0;
    let travel = 0;
    const onScroll = (e: Event) => {
      if (!desktop.matches) return;
      const page = document.scrollingElement;
      const el = e.target === document ? page : e.target;
      if (!(el instanceof Element) || (el !== page && el !== area)) return;
      // Clamped: Safari's rubber band past either end is not a change of direction.
      const max = Math.max(0, el.scrollHeight - el.clientHeight);
      const y = Math.min(Math.max(el.scrollTop, 0), max);
      if (el !== source) {
        source = el;
        lastY = y;
        travel = 0;
      }
      const dy = y - lastY;
      lastY = y;
      if (y <= full - first) {
        travel = 0;
        setFolded(false);
        return;
      }
      if (!dy || !theirs()) {
        travel = 0;
        return;
      }
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (travel >= TRAVEL_PX && !keyboardIn()) setFolded(true);
      else if (travel <= -TRAVEL_PX) setFolded(false);
    };
    const onFocus = () => setFolded(false);
    const onWidth = () => {
      if (!desktop.matches) setFolded(false);
    };

    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(header);
    sized.observe(top);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("wheel", onInput, { capture: true, passive: true });
    window.addEventListener("touchmove", onInput, { capture: true, passive: true });
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onUp, true);
    fold.addEventListener("focusin", onFocus);
    desktop.addEventListener("change", onWidth);
    return () => {
      sized.disconnect();
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("wheel", onInput, true);
      window.removeEventListener("touchmove", onInput, true);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onUp, true);
      fold.removeEventListener("focusin", onFocus);
      desktop.removeEventListener("change", onWidth);
      header.removeAttribute("data-folded");
      root.style.removeProperty("--site-header-h");
      root.style.removeProperty("--site-header-fold");
    };
  }, []);
  return <span ref={ref} hidden />;
}
