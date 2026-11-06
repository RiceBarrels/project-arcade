"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Within this many pixels of the end counts as at the newest. */
const PINNED_PX = 8;
/** How long a target that isn't on the page yet is waited for. */
const WAIT_MS = 10_000;
const INPUT = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

type Place = {
  placed: boolean;
  pinned: boolean;
  fromEnd: number;
  anchor: { key: string; top: number } | null;
  /** The scrollTop this code last set: a scroll event that lands there is ours, not the person's. */
  ours: number;
  /** The sizes at the last read: a scroll event that comes with new sizes is the layout's (WebKit). */
  sh: number;
  ch: number;
};

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function rowIn(list: HTMLElement | null, key: string) {
  return list?.querySelector<HTMLElement>(`[data-row="${CSS.escape(key)}"]`) ?? null;
}

/** Where the log is now: its distance from the end, and the first row in view (nothing while it is hidden). */
function measure(el: HTMLElement, list: HTMLElement | null, place: Place) {
  if (el.clientHeight === 0) return false;
  place.sh = el.scrollHeight;
  place.ch = el.clientHeight;
  place.fromEnd = Math.max(0, el.scrollHeight - el.clientHeight - el.scrollTop);
  place.pinned = place.fromEnd <= PINNED_PX;
  const top = el.getBoundingClientRect().top;
  place.anchor = null;
  for (const row of list?.querySelectorAll<HTMLElement>("[data-row]") ?? []) {
    const r = row.getBoundingClientRect();
    if (r.bottom > top + 1) {
      place.anchor = { key: row.dataset.row ?? "", top: r.top - top };
      break;
    }
  }
  return place.fromEnd > el.clientHeight / 2;
}

/** Scrolls the log to `top` at once, and remembers that this scroll is ours. */
function jump(el: HTMLElement, top: number, place: Place) {
  el.scrollTop = top;
  place.ours = el.scrollTop;
}

/** Puts a row a third of the way down the log. */
function scrollToRow(el: HTMLElement, row: HTMLElement, behavior: ScrollBehavior, place: Place) {
  const delta = row.getBoundingClientRect().top - el.getBoundingClientRect().top - el.clientHeight / 3;
  if (behavior === "smooth") {
    place.ours = -1;
    el.scrollTo({ top: el.scrollTop + delta, behavior });
  } else jump(el, el.scrollTop + delta, place);
}

/**
 * Where a chat's log is scrolled (plan 4.5 and the 6号 review, S6, S7, M9).
 * The log is its own scroller (`scroller`); every row in `content` carries
 * data-row="<key>".
 *
 * - Opening: in a layout effect, before the first paint (so a phone's push
 *   slide-in already shows it): at `target`'s row, a third of the way down,
 *   or at the newest. Instant: this is not a move the person asked for.
 * - Shown again (Next keeps recent pages mounted but hidden, and shows them
 *   again on Back): the same place, kept as the distance from the end on
 *   every scroll (a hidden scroller has none to read).
 * - While it is at the newest it stays there: new rows, a card that grows,
 *   the composer growing (on phones the room kept free at the log's end
 *   under it, chat-column.tsx), the keyboard. Otherwise what is on screen stays
 *   put when anything changes size above it (earlier messages loaded, a card
 *   locking) or below it (a new message while reading back): the first row
 *   in view is kept where it was. The browser's own scroll anchoring is off
 *   (overflow-anchor: none on the scroller, in its classes): only Chromium
 *   has it, and it would add its correction to this one.
 * - `target` changing while open (a ?loan= link to another card): scrolls
 *   there (instant under Reduce Motion), waiting for the row if it isn't on
 *   the page yet, unless the person scrolls, taps or types first.
 * - Sending a message (`sent` changes): to the newest at once.
 * - `away`: scrolled back more than half a screen from the newest (shows
 *   "Back to newest"); `toNewest()` goes there, straight there from more
 *   than a screen away.
 */
export function useChatScroll(
  scroller: React.RefObject<HTMLElement | null>,
  content: React.RefObject<HTMLElement | null>,
  target: string | null,
  /** Goes up by one with each message you send: the log goes to the newest and stays there. */
  sent = 0,
) {
  const [away, setAway] = useState(false);
  const place = useRef<Place>({ placed: false, pinned: true, fromEnd: 0, anchor: null, ours: -1, sh: 0, ch: 0 });
  const openedAt = useRef(target);

  // Opening, and shown again.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const p = place.current;
    if (!p.placed) {
      p.placed = true;
      const row = openedAt.current ? rowIn(content.current, openedAt.current) : null;
      if (row) scrollToRow(el, row, "instant", p);
      else jump(el, el.scrollHeight, p);
    } else jump(el, p.pinned ? el.scrollHeight : el.scrollHeight - el.clientHeight - p.fromEnd, p);
    measure(el, content.current, p);
  }, [scroller, content]);

  // Keeping the place while sizes change; following the person's scrolling.
  useEffect(() => {
    const el = scroller.current;
    const list = content.current;
    if (!el || !list) return;
    const p = place.current;
    const read = () => {
      const far = measure(el, list, p);
      if (el.clientHeight > 0) setAway(far);
    };
    const keep = () => {
      if (el.clientHeight === 0) return;
      if (p.pinned) jump(el, el.scrollHeight, p);
      else if (p.anchor) {
        const row = rowIn(list, p.anchor.key);
        if (row) jump(el, el.scrollTop + row.getBoundingClientRect().top - el.getBoundingClientRect().top - p.anchor.top, p);
      }
      read();
    };
    // A scroll that this code made (it may land after the content grew again) keeps the log pinned if
    // it was; only the person's own scrolling decides whether it is at the newest. WebKit also scrolls
    // when a reflow (a rotation, the keyboard) changes the sizes, before the ResizeObserver says so:
    // that is the layout's, kept like any size change.
    const onScroll = () => {
      if (el.clientHeight > 0 && (el.scrollHeight !== p.sh || el.clientHeight !== p.ch)) return keep();
      if (Math.abs(el.scrollTop - p.ours) < 1) {
        if (p.pinned) {
          jump(el, el.scrollHeight, p);
          setAway(false);
        }
        return;
      }
      p.ours = -1;
      read();
    };
    const sized = new ResizeObserver(keep);
    sized.observe(el);
    sized.observe(list);
    el.addEventListener("scroll", onScroll, { passive: true });
    // Sizes may have changed since the opening placed it (the room kept free under the phone's composer,
    // set by the column after this log's own layout effect): keep the place, don't just read it.
    keep();
    return () => {
      sized.disconnect();
      el.removeEventListener("scroll", onScroll);
    };
  }, [scroller, content]);

  // A new target while open.
  useEffect(() => {
    if (target === openedAt.current) return;
    openedAt.current = target;
    const el = scroller.current;
    const list = content.current;
    if (!target || !el || !list) return;
    let observer: MutationObserver | null = null;
    let timer = 0;
    const stop = () => {
      observer?.disconnect();
      window.clearTimeout(timer);
      for (const type of INPUT) window.removeEventListener(type, stop, true);
    };
    const go = () => {
      const row = rowIn(list, target);
      if (!row) return false;
      stop();
      scrollToRow(el, row, reduced() ? "instant" : "smooth", place.current);
      return true;
    };
    if (go()) return;
    observer = new MutationObserver(go);
    observer.observe(list, { childList: true, subtree: true });
    timer = window.setTimeout(stop, WAIT_MS);
    for (const type of INPUT) window.addEventListener(type, stop, { capture: true, passive: true });
    return stop;
  }, [target, scroller, content]);

  // Your own message: back to the newest, at once, wherever you were.
  const sentSeen = useRef(sent);
  useLayoutEffect(() => {
    if (sent === sentSeen.current) return;
    sentSeen.current = sent;
    const el = scroller.current;
    if (!el) return;
    place.current.pinned = true;
    jump(el, el.scrollHeight, place.current);
  }, [sent, scroller]);

  function toNewest() {
    const el = scroller.current;
    if (!el) return;
    const far = el.scrollHeight - el.clientHeight - el.scrollTop > el.clientHeight;
    el.scrollTo({ top: el.scrollHeight, behavior: far || reduced() ? "instant" : "smooth" });
  }

  return { away, toNewest };
}
