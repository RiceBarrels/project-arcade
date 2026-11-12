"use client";

import { useEffect } from "react";
import { tapFeedback } from "@/lib/haptics";
import { linkDirection } from "@/lib/nav";
import { ENTRY_KEY, entryKeyOf, entryWritten, followScroll, newEntryKey } from "./scroll-memory";

// Page-wide listeners for the phone layout. Renders nothing.
// - Slide direction: sets <html data-nav="forward"> just before a link is
//   followed, so the page transition CSS (globals.css) pushes the new page in.
//   Every link pushes (lib/nav.ts linkDirection), except a tab: a tap in the
//   tab bar or on the top bar's site name ("tab": a short cross-fade in
//   place, nothing under Reduce Motion), and a link marked
//   data-direction="back" ("Back to your listings"), which slides back. The
//   Back button sets its own ("back-root", or "back" for its fallback link).
//   Each direction is cleared only by whoever set it (a token), never one set
//   later.
// - In-app history depth: every history entry this tab creates on the site
//   carries __paDepth (how many site entries lie behind it), so the Back
//   button knows whether history.back() stays on the site.
// - Scroll memory (phones): Back and Forward bring a page back where it was
//   scrolled (scroll-memory.ts; each entry carries its own key, __paEntry).
// - Same-page links (#request): scroll the target into view and move focus to
//   it, without a history entry (one would need an extra Back press). Only the
//   page on screen counts: pages visited before stay in the document, hidden,
//   with targets of the same id. A target not on screen yet (still streaming
//   in, like the item page's request box under its phone bar's button) is
//   waited for, as an arrival is (components/hash-arrival.tsx).
// - Tap feedback on buttons and bottom-bar tabs (lib/haptics.ts).
// - Press feedback on touch (globals.css, press utilities): browsers hold
//   :active back until they know a touch isn't a scroll, so the pressed
//   element gets [data-pressed] the moment the finger lands, cleared on
//   release or when the touch becomes a scroll (pointercancel). iOS Safari
//   also only applies :active when the page listens for touches, hence the
//   empty touchstart listener.
// - Long press on a link (touch only): no context menu or preview (Android;
//   iOS is CSS, globals.css). A mouse right-click or the keyboard's menu key
//   still opens it.
// - On-screen keyboard: <html data-keyboard="open"> hides the bottom bar so it
//   doesn't float over the input being typed in.
// - A page the browser brings back from its back-forward cache (Back after
//   leaving the site, or after a sign-out's full page load) is loaded afresh:
//   restored, it would show what the last person left on screen, their chats
//   and drafts included, on a shared device.
// - One-time effects (globals.css, Controls): a checkbox, radio or calendar day
//   the person clicks (keyboard included), and a field whose aria-invalid
//   turns true, get [data-flash] for a moment, so the grow-in, pop or shake
//   plays on that real change only, never again when a page is shown again.

type Direction = "forward" | "back" | "back-root" | "tab";

const DEPTH_KEY = "__paDepth";

function hasDepth(state: unknown): state is Record<string, unknown> {
  return !!state && typeof state === "object" && DEPTH_KEY in state;
}

function readDepth(state: unknown) {
  const d = hasDepth(state) ? state[DEPTH_KEY] : undefined;
  return typeof d === "number" && d > 0 ? d : 0;
}

// Read before hydration: the router's first history write drops custom state
// (so a reload keeps its depth until it is stamped again).
const initialDepth = typeof window === "undefined" ? 0 : readDepth(window.history.state);
let trackingDepth = false;

/**
 * The current entry's own depth. Read from history.state at the moment it is
 * needed, never a counter: on Back the router rewrites the restored entry
 * before any popstate listener runs.
 */
function currentDepth() {
  const state = window.history.state;
  return hasDepth(state) ? readDepth(state) : initialDepth;
}

/**
 * True when the entry before this one is a page of this site, so history.back() stays here. `skip`: that
 * many entries just below this one are passed over (they are this page's own), asking about the one under them.
 */
export function canGoBackInApp(skip = 0) {
  return currentDepth() - skip > 0;
}

/** The current entry's depth among the site's entries (step forms: components/steps/use-step-flow.ts). */
export function historyDepth() {
  return currentDepth();
}

/**
 * Stamps every history entry with its depth and its own key (scroll-memory.ts:
 * a replace keeps the entry's key, a push gets a new one). Next writes history
 * through window.history.pushState/replaceState (passing its own entries
 * straight through its patch), so wrapping them sees router pushes, replaces
 * and programmatic router.push alike; after each write the scroll memory
 * hears which entry is now on screen.
 */
function trackHistoryDepth() {
  if (trackingDepth) return;
  trackingDepth = true;
  const stamp = (data: unknown, d: number, key: string) => ({
    ...(data && typeof data === "object" ? data : {}),
    [DEPTH_KEY]: d,
    [ENTRY_KEY]: key,
  });
  const push = window.history.pushState;
  const replace = window.history.replaceState;
  window.history.pushState = function (this: History, data: unknown, unused: string, url?: string | URL | null) {
    push.call(this, stamp(data, currentDepth() + 1, newEntryKey()), unused, url);
    entryWritten(window.history.state);
  };
  window.history.replaceState = function (this: History, data: unknown, unused: string, url?: string | URL | null) {
    replace.call(this, stamp(data, currentDepth(), entryKeyOf(window.history.state) ?? newEntryKey()), unused, url);
    entryWritten(window.history.state);
  };
  // Put the depth (and a key) back on the current entry.
  window.history.replaceState(window.history.state, "");
}

/** The top bar with a back button on screen (top-bar.tsx; Next keeps visited pages mounted but hidden). */
export function visibleBackBar() {
  return [...document.querySelectorAll("[data-back-bar]")].find((el) => el.getClientRects().length > 0) ?? null;
}

let navToken = 0;

/** Marks the next page transition's direction; returns a token for clearNavDirection. */
export function setNavDirection(dir: Direction | null) {
  navToken += 1;
  const root = document.documentElement;
  if (dir) root.dataset.nav = dir;
  else delete root.dataset.nav;
  return navToken;
}

let stepBackAt = 0;

/**
 * A step-by-step form's Back from our own top-bar button (TopBar), marked just
 * before its history.back(): the form plays its backward step slide for it.
 * iPhone's swipe-back and the browser's Back aren't marked: they stay instant
 * (Safari draws its own swipe).
 */
export function markStepBack() {
  stepBackAt = Date.now();
}

/** For the form's popstate: true once if that step back came from our button (just now). */
export function takeStepBack() {
  const ours = Date.now() - stepBackAt < 1000;
  stepBackAt = 0;
  return ours;
}

/** The token of the direction set last. */
export function currentNavToken() {
  return navToken;
}

/** Clears the direction, unless a newer one has been set since `token`. */
export function clearNavDirection(token: number) {
  if (token === navToken) setNavDirection(null);
}

/** Scrolls a same-page target into view and moves focus to it (no keyboard pop-up: the target itself). */
function jumpTo(el: HTMLElement) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  if (!el.matches("a[href], button, input, select, textarea, [tabindex]")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/** The element with this id on the page on screen (a hidden page may have one too), if it is shown yet. */
function shownTarget(id: string) {
  for (const el of document.querySelectorAll<HTMLElement>(`#${CSS.escape(id)}`)) if (el.getClientRects().length > 0) return el;
  return null;
}

/** How long a same-page link waits for its target to stream in, as an arrival does (components/hash-arrival.tsx). */
const TARGET_WAIT_MS = 10_000;
const INPUT = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
let stopWaiting: (() => void) | null = null;

/**
 * Jumps to the target once it is shown, unless the person does something
 * else first or leaves the page. Checked every frame: streamed content may
 * arrive in the document hidden and be shown later by a style change.
 */
function jumpWhenShown(id: string) {
  stopWaiting?.();
  const path = location.pathname;
  const until = performance.now() + TARGET_WAIT_MS;
  const check = (now: number) => {
    if (location.pathname !== path || now > until) return stop();
    const el = shownTarget(id);
    // Found: one more frame, so whatever streamed in with it is laid out.
    frame = el ? requestAnimationFrame(() => (stop(), jumpTo(el))) : requestAnimationFrame(check);
  };
  let frame = requestAnimationFrame(check);
  function stop() {
    cancelAnimationFrame(frame);
    for (const type of INPUT) window.removeEventListener(type, stop, true);
    if (stopWaiting === stop) stopWaiting = null;
  }
  for (const type of INPUT) window.addEventListener(type, stop, { capture: true, passive: true });
  stopWaiting = stop;
}

const TAP_TARGETS = "button:not(:disabled), [role='button'], [data-bottom-nav] a, a[data-bar-me]";

const FLASH_TARGETS = "[data-slot='checkbox'], [data-slot='radio-group-item']";
const flashTimers = new WeakMap<Element, number>();

/** Marks a real change on `el` for a moment, so its one-time animation plays (globals.css: [data-flash]). */
function flash(el: Element) {
  window.clearTimeout(flashTimers.get(el));
  el.setAttribute("data-flash", "");
  flashTimers.set(el, window.setTimeout(() => el.removeAttribute("data-flash"), 700));
}

export function NavEffects() {
  useEffect(() => {
    const unfollowScroll = followScroll();
    trackHistoryDepth();
    // A field turning invalid shakes once (globals.css, Controls).
    const invalidObserver = new MutationObserver((records) => {
      for (const r of records) {
        if (r.target instanceof Element && r.target.getAttribute("aria-invalid") === "true" && r.oldValue !== "true") flash(r.target);
      }
    });
    invalidObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["aria-invalid"], attributeOldValue: true });

    function onClick(e: MouseEvent) {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      if (target.closest(TAP_TARGETS)) tapFeedback();
      // A control the person just changed (its check mark or dot animates in).
      const changed = target.closest(FLASH_TARGETS);
      if (changed) flash(changed);
      // A picked calendar day: the calendar renders new day buttons on every
      // change, so mark the new one for that date after React has committed
      // (next frame, before it is painted).
      const day = target.closest("[data-slot='calendar'] [data-day]")?.getAttribute("data-day");
      if (day) requestAnimationFrame(() => document.querySelectorAll(`[data-slot='calendar'] [data-day="${CSS.escape(day)}"]`).forEach(flash));

      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = target.closest("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search && url.hash) {
        let id: string;
        try {
          id = decodeURIComponent(url.hash.slice(1));
        } catch {
          return; // a malformed %-escape (typed by hand): no target, the browser's own handling
        }
        // Never the browser's own jump: it would take the first element with
        // the id, which may be on a hidden page, and add a history entry.
        e.preventDefault();
        const el = shownTarget(id);
        if (el) jumpTo(el);
        else jumpWhenShown(id);
        return;
      }
      if (url.pathname === location.pathname) return;
      // A tab (the tab bar, or the site name to Home): a switch, not a step deeper. Under Reduce Motion
      // nothing moves at all (the CSS asks for no-preference too).
      const tab = a.closest("[data-bottom-nav], [data-bar-logo]");
      const dir = tab
        ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? null
          : "tab"
        : a.dataset.direction === "back"
          ? "back"
          : linkDirection(location.pathname, url.pathname);
      const token = setNavDirection(dir);
      pendingLink = { token, href: location.href };
    }

    // A link whose own handler cancelled the navigation leaves its direction
    // set: clear it on the next press if the page never changed.
    let pendingLink: { token: number; href: string } | null = null;
    function dropStaleDirection() {
      if (pendingLink && location.href === pendingLink.href) clearNavDirection(pendingLink.token);
      pendingLink = null;
    }

    function onPopState() {
      // Our Back button runs its own slide (TopBar, data-nav="back-root"). Other
      // history moves (browser button, swipe gesture) stay instant, so a swipe the
      // browser already animated never gets a second slide on top.
      if (document.documentElement.dataset.nav !== "back-root") setNavDirection(null);
    }

    function onPageShow(e: PageTransitionEvent) {
      if (e.persisted) window.location.reload();
    }

    // Keyboard: the visual viewport shrinks well below the layout viewport while an input has focus.
    const vv = window.visualViewport;
    function onViewport() {
      if (!vv) return;
      const el = document.activeElement;
      const typing = el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
      const open = typing && window.innerHeight - vv.height > 150;
      if (open) document.documentElement.dataset.keyboard = "open";
      else delete document.documentElement.dataset.keyboard;
    }

    const noop = () => {};
    let pressed: Element | null = null;
    function unpress() {
      pressed?.removeAttribute("data-pressed");
      pressed = null;
    }
    // Touch long-press menu (Android): only right after a touch, never for a
    // mouse or the keyboard's menu key.
    let touchInput = false;
    function onContextMenu(e: MouseEvent) {
      unpress();
      if (!touchInput) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("a[href], [role='link']")) e.preventDefault();
    }
    function onKeyDown() {
      touchInput = false;
    }

    function onPointerDown(e: PointerEvent) {
      dropStaleDirection();
      touchInput = e.pointerType === "touch";
      if (e.pointerType === "mouse" || !e.isPrimary) return; // a mouse gets :active at once
      const el = e.target instanceof Element ? e.target.closest(".press, .press-surface, .press-row, [data-slot='switch']") : null;
      unpress();
      if (!el || el.matches(":disabled, [aria-disabled='true']")) return;
      pressed = el;
      el.setAttribute("data-pressed", "");
    }
    document.addEventListener("touchstart", noop, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointerup", unpress, true);
    document.addEventListener("pointercancel", unpress, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("blur", unpress);
    window.addEventListener("popstate", onPopState);
    window.addEventListener("pageshow", onPageShow);
    vv?.addEventListener("resize", onViewport);
    document.addEventListener("focusout", onViewport);
    return () => {
      document.removeEventListener("touchstart", noop);
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointerup", unpress, true);
      document.removeEventListener("pointercancel", unpress, true);
      unpress();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("blur", unpress);
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pageshow", onPageShow);
      vv?.removeEventListener("resize", onViewport);
      document.removeEventListener("focusout", onViewport);
      invalidObserver.disconnect();
      stopWaiting?.();
      unfollowScroll();
    };
  }, []);

  return null;
}
