"use client";

import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { LocateFixed } from "lucide-react";
import { useMyPosition, useRoundedPosition } from "@/components/my-position";
import { Link } from "@/i18n/link";
import { nearestWithin, type LatLng } from "@/lib/location";
import { DistanceFrom, PositionOrder } from "./distance-badge";
import { msOf, scrollerOf } from "./motion";

/** One home row, as ids (each card is sent once, in `cards`). */
export type HomeRow = { key: string; title: string; icon: ReactNode; href?: string; ids: string[] };
/** An item with a public area, newest first: what Near you picks from. */
export type HomePlace = { id: string; lat: number; lng: number };

type Props = {
  rows: HomeRow[];
  /** One card per item (ItemCard, sized for a row: "(min-width: 40rem) 15rem, 11rem"). */
  cards: Record<string, ReactNode>;
  /** The first row's card whose photo is preloaded (leadPhotoIndex). */
  lead: { id: string; card: ReactNode } | null;
  places: HomePlace[];
  /** t("Near you"), from the server. */
  nearYouTitle: string;
  /** t("See all"), from the server. */
  seeAll: string;
};

type Mode = "still" | "push" | "above";

/**
 * When the person last did something in this document (a press, a key, focus, the wheel, a scroll). Listened for
 * from when this code loads, so input while the page is still hydrating counts too (input before any of the page's
 * code has run can't be seen).
 */
let inputAt = Number.NEGATIVE_INFINITY;
if (typeof document !== "undefined") {
  for (const k of ["pointerdown", "touchstart", "keydown", "focusin", "wheel", "scroll"])
    document.addEventListener(k, () => (inputAt = performance.now()), { capture: true, passive: true });
}

const noSubscribe = () => () => {};

/**
 * Home's rows (app/[locale]/page.tsx), early-Netflix style: horizontal
 * shelves (native scroll-snap, no JS). Each list bleeds to the screen edge
 * (-mx-4) but keeps a 16px inset via padding and matching scroll-padding, so
 * snapped cards and their shadows are never flush with or clipped at the edge.
 *
 * Near you comes first once the visitor's position is known in this tab
 * (Home's ask, Near me; components/my-position.ts): up to NEAR_YOU_MAX of the
 * items given (the newest 120) whose public area is within NEAR_YOU_KM of the
 * position rounded to about 1 km, nearest first, with their distance, even
 * when it repeats a row below (docs/copy-en.md 31.4). Worked out here, in the
 * browser; nothing about the position leaves it, and these cards don't
 * prefetch on sight (PositionOrder). The server never renders it (no position
 * there), so the prerendered page holds nothing about anyone.
 *
 * Its picks are kept for this Home once shown. It never moves what the
 * person is looking at:
 * - Home's first frame (a client navigation, or shown again after another
 *   page) already knowing the position: it is simply there.
 * - Out of sight (the Map tab, or results shown): put in, unseen.
 * - Its place scrolled past: put in above the view, the scroll corrected by
 *   its measured height, so nothing on screen moves.
 * - On screen and untouched since Home showed: it fades in, and what follows
 *   glides down from where it was to make room (translate only).
 * - On screen after the person did something (a tap, a key, focus, a
 *   scroll), or under Reduce Motion (nothing may glide, and a jump of the
 *   page is what that setting is for): it waits until its place has scrolled
 *   out of sight above.
 */
export function HomeShelves({ rows, cards, lead, places, nearYouTitle, seeAll }: Props) {
  const at = useRoundedPosition();
  const me = useMyPosition();
  const picks = useMemo(() => (at ? nearestWithin(places, at).map((p) => p.id) : []), [places, at]);
  // Kept for this Home once shown. A client render that already knows the position has it in its first frame.
  const [near, setNear] = useState<{ ids: string[]; from: LatLng } | null>(() => (at && picks.length ? { ids: picks, from: at } : null));
  const shelves = rows.filter((r) => r.ids.length > 0);
  const firstRow = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLElement>(null);
  const plan = useRef<{ mode: Mode; top: number; scroller: HTMLElement } | null>(null);
  // This commit shows Home (it mounted, or came back from hidden): nothing of it has been seen yet.
  const showing = useRef(true);
  // Since when input counts: Home's first show on a page load from the start (it can hydrate after the person has
  // done something); a later show (a client navigation, or back from hidden) from that show.
  const hydrating = useSyncExternalStore(noSubscribe, () => false, () => true);
  const [fromLoad] = useState(hydrating);
  const shownAt = useRef(0);
  // Home has been hidden since it was last shown (Next keeps it, hidden, while another page shows).
  const hidden = useRef(false);
  const live = useRef(false);
  const [recheck, setRecheck] = useState(0);

  useLayoutEffect(() => {
    showing.current = true;
    const id = requestAnimationFrame(() => (showing.current = false));
    return () => cancelAnimationFrame(id);
  }, []);
  useLayoutEffect(() => {
    // The page's start is 0 on performance.now()'s clock.
    shownAt.current = fromLoad && !hidden.current ? 0 : performance.now();
    hidden.current = false;
    live.current = true;
    return () => {
      live.current = false;
      // Really hidden, not React's second run in development (that sets this up again in the same task).
      queueMicrotask(() => {
        if (!live.current) hidden.current = true;
      });
    };
  }, [fromLoad]);

  // How the row goes in: never where it would push what the person is looking at.
  useLayoutEffect(() => {
    if (near || !at || picks.length === 0) return;
    const anchor = firstRow.current;
    if (!anchor) return;
    const scroller = scrollerOf(anchor) as HTMLElement;
    const doc = scroller === document.scrollingElement;
    const top = anchor.getBoundingClientRect().top;
    const viewTop = doc ? 0 : scroller.getBoundingClientRect().top;
    const go = (mode: Mode) => {
      plan.current = { mode, top, scroller };
      // Our own correction only: the browser's scroll anchoring would add its own.
      if (mode === "above") scroller.style.overflowAnchor = "none";
      setNear({ ids: picks, from: at });
    };
    if (anchor.getClientRects().length === 0) return go("still"); // out of sight: the Map tab, or results shown
    if (top < viewTop) return go("above"); // scrolled past: put in above the view
    if (showing.current) return go("still"); // Home's first frame: nothing seen yet
    if (inputAt < shownAt.current && !matchMedia("(prefers-reduced-motion: reduce)").matches) return go("push"); // on screen, untouched
    // Otherwise wait until its place has scrolled out of sight above, or is hidden (the Map tab, results), then
    // decide again. Read on each scroll, and when its box changes (hidden: none). Below the view (a short screen
    // at the top) is neither: it keeps waiting, with this one listener and observer. (An IntersectionObserver
    // would miss a jump from below the view to above it, or to hidden: neither crosses the view.) What scrolls is
    // found again each time, and the listener catches the page's scroll and any container's (capture on the
    // document): turning a phone switches the layout between the content area scrolling and the page.
    const out = () => {
      if (anchor.getClientRects().length === 0) return setRecheck((n) => n + 1);
      const now = scrollerOf(anchor);
      const nowTop = now === document.scrollingElement ? 0 : now.getBoundingClientRect().top;
      if (anchor.getBoundingClientRect().bottom <= nowTop) setRecheck((n) => n + 1);
    };
    document.addEventListener("scroll", out, { capture: true, passive: true });
    const box = new ResizeObserver(out);
    box.observe(anchor);
    return () => {
      document.removeEventListener("scroll", out, { capture: true });
      box.disconnect();
    };
  }, [near, at, picks, recheck]);

  // Put in: measured offsets (a browser that already anchored the scroll gives 0); only translate and opacity move.
  useLayoutEffect(() => {
    const p = plan.current;
    plan.current = null;
    const anchor = firstRow.current;
    const row = rowRef.current;
    if (!p || !anchor || !row) return;
    const delta = anchor.getBoundingClientRect().top - p.top;
    if (p.mode === "above") {
      p.scroller.scrollTop += delta;
      requestAnimationFrame(() => (p.scroller.style.overflowAnchor = ""));
      return;
    }
    if (p.mode !== "push") return;
    const root = getComputedStyle(document.documentElement);
    const easing = root.getPropertyValue("--motion-spring").trim() || "ease-out";
    row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: msOf(root.getPropertyValue("--motion-duration-fast")) || 365, easing });
    if (!delta) return;
    const duration = msOf(root.getPropertyValue("--motion-duration")) || 515;
    // The rows after it, then the page's introduction: each glides from where it was.
    for (let el = row.nextElementSibling; el; el = el.nextElementSibling)
      (el as HTMLElement).animate([{ translate: `0 ${-delta}px` }, { translate: "0 0" }], { duration, easing });
  }, [near]);

  return (
    <>
      {near && (
        <section ref={rowRef} data-slot="near-you" className="space-y-3">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <LocateFixed aria-hidden className="size-6" />
            {nearYouTitle}
          </h2>
          <PositionOrder value>
            <DistanceFrom value={me ? near.from : null}>
              <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-5 pt-1">
                {near.ids.map((id) => (
                  <li key={id} className="w-44 shrink-0 snap-start sm:w-60">
                    {cards[id]}
                  </li>
                ))}
                {/* Trailing spacer: keeps the last card's end inset visible. */}
                <li aria-hidden className="w-px shrink-0" />
              </ul>
            </DistanceFrom>
          </PositionOrder>
        </section>
      )}
      {shelves.map((r, i) => (
        <section key={r.key} ref={i === 0 ? firstRow : undefined} className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <h2 className="flex items-center gap-2 text-2xl font-bold">
              {r.icon}
              {r.title}
            </h2>
            {r.href && (
              <Link href={r.href} className="inline-flex items-center px-1 text-sm font-medium underline underline-offset-4">
                {seeAll}
              </Link>
            )}
          </div>
          <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-5 pt-1">
            {r.ids.map((id) => (
              <li key={id} className="w-44 shrink-0 snap-start sm:w-60">
                {/* Only the first row's lead card preloads its photo (the one in view on load). */}
                {i === 0 && lead?.id === id ? lead.card : cards[id]}
              </li>
            ))}
            {/* Trailing spacer: keeps the last card's end inset visible. */}
            <li aria-hidden className="w-px shrink-0" />
          </ul>
        </section>
      ))}
    </>
  );
}
