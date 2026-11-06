/**
 * Phones: Back and Forward bring a page back where it was scrolled (owner,
 * 2026-11-06). Only the content area scrolls there ([data-app-scroll],
 * app/[locale]/layout.tsx), which the browser's own scroll restoration never
 * looks at, so this does it. nav-effects.tsx gives every history entry a key
 * (__paEntry) and calls in here.
 *
 * - Kept: the content area's scrollTop for each entry, followed on every
 *   scroll while that entry's page is on screen, and read once more when a
 *   Back or Forward starts (the page is still there then).
 * - Put back: when the router writes the entry it moved to, in the same
 *   commit that shows the page (Next keeps recently visited pages, hidden, so
 *   the content is all there), just after that commit and before the screen
 *   is drawn, so the Back button's slide (top-bar.tsx) already shows the page
 *   in place. Content still streaming in is waited for as it grows (a few
 *   seconds), unless the person scrolls or taps first.
 * - A new page (any link, a tab, a redirect) starts at its very top, in the
 *   same way (the router alone leaves the page's top margin under the top bar
 *   when the page before was scrolled); one opened at a #target is left to
 *   components/hash-arrival.tsx. Entries of the same page (a listing form's
 *   steps, the catalogue's filters) are left to the page.
 * - A chat keeps its own place: its log is its own scroller
 *   (components/messages/use-chat-scroll.ts); the content area doesn't scroll
 *   on a chat page.
 * - Kept in memory only: a reload starts afresh. Wider screens scroll the page
 *   itself, which the browser restores.
 */

export const ENTRY_KEY = "__paEntry";

const PHONE = "(width < 48rem)";
const WAIT_MS = 3000;
const INPUT = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

const kept = new Map<string, number>();
/** The entry whose page is on screen, and that page's path. */
let shown: { key: string; path: string } | null = null;
let seq = 0;
let stopWaiting: (() => void) | null = null;

/** A key for a new history entry. */
export function newEntryKey() {
  seq += 1;
  return `${Date.now().toString(36)}.${seq.toString(36)}`;
}

/** The key of a history entry's state, if it has one. */
export function entryKeyOf(state: unknown): string | null {
  const key = state && typeof state === "object" ? (state as Record<string, unknown>)[ENTRY_KEY] : null;
  return typeof key === "string" ? key : null;
}

function contentArea() {
  if (!window.matchMedia(PHONE).matches) return null;
  return document.querySelector<HTMLElement>("[data-app-scroll]");
}

function keep() {
  const el = contentArea();
  if (el && shown) kept.set(shown.key, el.scrollTop);
}

function onScroll(e: Event) {
  if (shown && e.target instanceof HTMLElement && e.target.hasAttribute("data-app-scroll") && window.matchMedia(PHONE).matches) {
    kept.set(shown.key, e.target.scrollTop);
  }
}

/** Starts following the content area's scrolling; returns the clean-up. */
export function followScroll() {
  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  // Back or Forward has started: the page we leave is still on screen.
  window.addEventListener("popstate", keep, true);
  return () => {
    document.removeEventListener("scroll", onScroll, true);
    window.removeEventListener("popstate", keep, true);
    stopWaiting?.();
  };
}

/**
 * Called after every history write (nav-effects.tsx). The router writes the
 * entry in the commit that shows its page: after a Back or Forward, that is
 * when the page we came back to is on screen.
 */
export function entryWritten(state: unknown) {
  const key = entryKeyOf(state);
  if (!key) return;
  const was = shown;
  shown = { key, path: location.pathname };
  // The same page: another write for the same entry (a search typed, a refresh), or a page's own
  // entries (steps, filters). Left alone.
  if (!was || was.path === shown.path) return;
  stopWaiting?.();
  const el = contentArea();
  if (!el) return;
  // Another page. Seen before on this entry (Back, Forward): where it was. New (a link, a tab, a
  // redirect): its very top. The router only lines the page's first element up with the top bar,
  // which leaves the page's own top margin under it when the page before was scrolled. Unless the
  // address asks for a #target: that is scrolled to by components/hash-arrival.tsx.
  const top = was.key === key ? undefined : kept.get(key);
  if (top === undefined && location.hash) return;
  // After the rest of this commit (the page's own layout, the router's scroll), before the screen is drawn.
  queueMicrotask(() => restore(el, top ?? 0, key));
}

function restore(el: HTMLElement, top: number, key: string) {
  if (shown?.key !== key) return;
  const reached = () => el.scrollHeight - el.clientHeight >= top - 1;
  el.scrollTop = top;
  if (reached()) return;
  // Not all there yet: follow it as it grows, as far as it goes each time.
  const grown = new ResizeObserver(() => {
    el.scrollTop = top;
    if (reached()) stop();
  });
  for (const child of el.children) grown.observe(child);
  const timer = window.setTimeout(stop, WAIT_MS);
  for (const type of INPUT) window.addEventListener(type, stop, { capture: true, passive: true });
  function stop() {
    grown.disconnect();
    window.clearTimeout(timer);
    for (const type of INPUT) window.removeEventListener(type, stop, true);
    if (stopWaiting === stop) stopWaiting = null;
  }
  stopWaiting = stop;
}
