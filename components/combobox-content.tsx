"use client";

import { useCallback, useState, type RefObject } from "react";
import { PopoverContent } from "@/components/ui/popover";

/** Below, its usual place, is chosen with this much room: the search field and about three results. */
const ENOUGH_REM = 12;
/** Less room than this on its side (the field and one result), and more on the other: it moves over. */
const TOO_LITTLE_REM = 6;
/** Kept clear between the list and the edge of what is visible (the offset from its field, and a margin). */
const GAP_REM = 0.75;

type Side = "top" | "bottom";
type Place = { side: Side; room: number };

/**
 * PopoverContent for a combobox: a Popover holding a Command, a search field
 * over results that come and go as someone types (the listing form's address field,
 * and any field built the same way, such as a text input that is the
 * Popover's anchor).
 *
 * A popover normally flips to whichever side of its trigger it fits on, and
 * checks again whenever its size changes. A combobox changes size with every
 * keystroke, so it jumped from above its field to below it and back while
 * someone typed. This one picks its side once, when it opens, and keeps it.
 * The room is what is visible: the visual viewport, so a phone's keyboard
 * counts, and on phones the fixed top bar. On a touch screen a field in the
 * lower half opens upward (the keyboard is up, or comes up, below it);
 * otherwise below when there is room for a few results, else the roomier
 * side. When the keyboard comes or goes, the room is measured again (and the
 * list moves over only if its side has become too small). The results scroll
 * within that room. Above its field, the search field comes last, next to
 * the field it opened from, so it stays put while the results above it
 * change (globals.css, Overlays).
 *
 * The field is found through the trigger's aria-controls; with an anchor
 * instead of a trigger (an input and a PopoverAnchor), pass `anchorRef`.
 */
export function ComboboxContent({
  ref,
  anchorRef,
  style,
  ...props
}: React.ComponentProps<typeof PopoverContent> & {
  /** The field it opens from, when that isn't a PopoverTrigger. */
  anchorRef?: RefObject<HTMLElement | null>;
}) {
  const [place, setPlace] = useState<Place | null>(null);

  // The content element comes and goes with each opening (Radix keeps this
  // component mounted): measure as it arrives, before paint, and while it is
  // open whenever the visible area changes; forget when it leaves.
  const attach = useCallback(
    (el: HTMLDivElement | null) => {
      assign(ref, el);
      if (!el) return;
      const anchor = anchorRef?.current ?? (el.id ? document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(el.id)}"]`) : null);
      if (!anchor) {
        if (process.env.NODE_ENV !== "production")
          console.warn("ComboboxContent: no field to open from (no anchorRef, no trigger with aria-controls); it will flip sides as it resizes.");
        return () => assign(ref, null);
      }
      const update = () => setPlace((prev) => same(prev, placeFor(anchor, prev?.side)));
      update();
      const vv = window.visualViewport;
      vv?.addEventListener("resize", update);
      vv?.addEventListener("scroll", update);
      return () => {
        vv?.removeEventListener("resize", update);
        vv?.removeEventListener("scroll", update);
        setPlace(null);
        assign(ref, null);
      };
    },
    [ref, anchorRef],
  );

  // Until measured, the usual placement (flips if it must); then that side, fixed, within the room.
  return (
    <PopoverContent
      ref={attach}
      style={place ? ({ ...style, "--combobox-room": `${place.room}px` } as React.CSSProperties) : style}
      {...props}
      {...(place ? { side: place.side, avoidCollisions: false } : {})}
    />
  );
}

function placeFor(anchor: HTMLElement, kept?: Side): Place {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const vv = window.visualViewport;
  const top = Math.max(vv?.offsetTop ?? 0, topBarHeight());
  const bottom = vv ? vv.offsetTop + vv.height : document.documentElement.clientHeight;
  const r = anchor.getBoundingClientRect();
  const room = { top: r.top - top, bottom: bottom - r.bottom };
  const other = (s: Side): Side => (s === "top" ? "bottom" : "top");
  let side: Side;
  if (kept) {
    side = room[kept] < TOO_LITTLE_REM * rem && room[other(kept)] > room[kept] ? other(kept) : kept;
  } else if (matchMedia("(pointer: coarse)").matches && (r.top + r.bottom) / 2 > (top + bottom) / 2) {
    side = "top";
  } else {
    side = room.bottom >= ENOUGH_REM * rem || room.bottom >= room.top ? "bottom" : "top";
  }
  return { side, room: Math.max(0, Math.round(room[side] - GAP_REM * rem)) };
}

/** The phone top bar's height (--top-bar-h, with the safe area), which a list must not reach under; none from md up. */
function topBarHeight() {
  if (!matchMedia("(width < 48rem)").matches) return 0;
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden;height:var(--top-bar-h)";
  document.body.append(probe);
  const h = probe.getBoundingClientRect().height;
  probe.remove();
  return h;
}

function same(a: Place | null, b: Place): Place {
  return a && a.side === b.side && a.room === b.room ? a : b;
}

function assign<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}
