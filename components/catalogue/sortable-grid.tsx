"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { readPosition, useRoundedPosition, type PositionError } from "@/components/my-position";
import { SEGMENTED_ITEM, SEGMENTED_TRACK, SegmentedThumb } from "@/components/segmented";
import { Spinner } from "@/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useT } from "@/i18n/client";
import { byDistance, type LatLng } from "@/lib/location";
import { cn } from "@/lib/utils";
import { DistanceFrom, PositionOrder } from "./distance-badge";
import { msOf, scrollerOf } from "./motion";

/** One card of the list, rendered on the server, with its public area (null: none yet). */
export type SortableCard = { id: string; approx: LatLng | null; card: React.ReactNode };

type Sort = "newest" | "nearest";
const SORTS: Sort[] = ["newest", "nearest"];

/** A tap on Newest or Nearest, kept for the rest of this tab's life (this tab's memory only), for every list after it. */
let chosenInTab: Sort | null = null;

/** A card's move still under way (its `translate`), in pixels. */
function shiftOf(el: HTMLElement): [number, number] {
  const [x = "0", y = "0"] = getComputedStyle(el).translate.split(" ");
  return [parseFloat(x) || 0, parseFloat(y) || 0];
}

type Spot = { x: number; y: number };

/**
 * The cards move to their new places when the order changes (Newest <->
 * Nearest): each glides from where it was to where it now is (FLIP), with the
 * site's spring. Where it was is measured at every change shown, in the
 * scrolled content's own coordinates, so scrolling in between doesn't count,
 * and a line that appears above the list in the same change (the sort hint)
 * is included. Each card's own place is used, so rows of different heights
 * stay exact. A change mid-move starts from where each card is on screen.
 * Only a reorder of the same cards moves (new results simply appear); none
 * under Reduce Motion. Element animations of the cards' own `translate`, so
 * they never start or join the page's view transitions. A change while the
 * list is out of sight (the Map tab) is taken as it is: nothing glides when
 * it shows again.
 */
function useReorderMotion(list: SortableCard[]) {
  const ref = useRef<HTMLUListElement>(null);
  const shown = useRef(list.map((c) => c.id));
  // Each card's place after the last change shown (without a move under way), in content coordinates.
  const places = useRef(new Map<string, Spot>());
  // Every commit: the places are kept current; a reorder of the same cards glides from them.
  useLayoutEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    // Not on screen (the Map tab is open): no places to keep (they would all read 0), and nothing moves, then
    // or when it shows again.
    if (ul.getClientRects().length === 0) {
      shown.current = list.map((c) => c.id);
      places.current = new Map();
      return;
    }
    const prev = shown.current;
    const next = list.map((c) => c.id);
    shown.current = next;
    const was = places.current;
    const scroller = scrollerOf(ul);
    const cards = [...ul.children] as HTMLElement[];
    const reorder = prev.join() !== next.join() && [...prev].sort().join() === [...next].sort().join();
    const moving = reorder && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A move under way (only those cards are read for it).
    const shift = cards.map((li): [number, number] => (li.getAnimations().length ? shiftOf(li) : [0, 0]));
    // Where each card is seen now: its last place plus its move under way.
    const seen = moving
      ? cards.map((li, i): Spot | null => {
          const at = was.get(next[i]);
          return at ? { x: at.x + shift[i][0], y: at.y + shift[i][1] } : null;
        })
      : [];
    if (moving) cards.forEach((li) => li.getAnimations().forEach((a) => a.cancel()));
    // Each card's place now (moves under way left out: their offset is taken off).
    const now = cards.map((li, i): Spot => {
      const r = li.getBoundingClientRect();
      const [sx, sy] = moving ? [0, 0] : shift[i];
      return { x: r.left + scroller.scrollLeft - sx, y: r.top + scroller.scrollTop - sy };
    });
    places.current = new Map(next.map((id, i) => [id, now[i]]));
    if (!moving) return;
    const root = getComputedStyle(document.documentElement);
    const duration = msOf(root.getPropertyValue("--motion-duration")) || 500;
    const easing = root.getPropertyValue("--motion-spring").trim() || "ease-out";
    cards.forEach((li, i) => {
      const from = seen[i];
      if (!from) return;
      const dx = from.x - now[i].x;
      const dy = from.y - now[i].y;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      li.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0 0" }], { duration, easing });
    });
  });
  return ref;
}

/**
 * The home List tab's cards with the Newest / Nearest sort (docs/copy-en.md
 * 37.6; Nearest as 1号 defined it, 2026-11-02):
 * - Nearest sorts only the cards already here (the newest 60 that match, or
 *   every item in the chosen map area, up to 1000) by the distance from the
 *   visitor's rounded position (about 1 km) to each item's public area; items
 *   without one go last. It is never disabled.
 * - A new set of results opens on Nearest from its first frame when a
 *   position is known (Home's ask, Near me, an earlier tap), else on Newest,
 *   without a sound. Nothing reorders by itself on screen: a position that
 *   comes while the list is shown leaves it as it is; one that comes while
 *   it is out of sight (the Map tab) sorts it there.
 * - A tap wins, for every list after it in this tab. Nearest's tap asks for
 *   the position only when none is known yet. Refused: back on Newest, with
 *   why. Not found in time: Newest, with why, until the answer still comes.
 *   The position stays in this tab's memory (components/my-position.ts):
 *   never in the URL, storage or a request.
 * - `cutOff`: the list stops at its limit and no map area is chosen; Nearest
 *   then says it sorted only these, and how to sort everything in one spot.
 * The choice isn't kept in the URL.
 */
export function SortableGrid({ cards, cutOff }: { cards: SortableCard[]; cutOff: boolean }) {
  const t = useT();
  const at = useRoundedPosition();
  const [choice, setChoice] = useState<Sort | null>(() => chosenInTab);
  // Each new set of cards decides once, in render (so its first frame is already sorted): Nearest if a position is known.
  const setKey = useMemo(() => cards.map((c) => c.id).join(), [cards]);
  const [auto, setAuto] = useState(() => ({ key: setKey, on: at !== null }));
  if (auto.key !== setKey) setAuto({ key: setKey, on: at !== null });
  const sort: Sort = choice ?? (auto.on ? "nearest" : "newest");
  // The thumb slides only after a choice (the first render shows it in place).
  const [moved, setMoved] = useState(false);
  const [locating, setLocating] = useState<"busy" | PositionError | null>(null);
  // Each Nearest tap; a later choice makes an earlier answer stale.
  const asked = useRef(0);
  // A tapped Nearest ran out of time: the answer may still come, and then finishes it.
  const late = useRef(false);

  const sorted = sort === "nearest" ? at : null;
  const list = useMemo(() => (sorted ? byDistance(cards, sorted) : cards), [cards, sorted]);
  const listRef = useReorderMotion(list);
  // The position came while the list was out of sight (the Map tab): sorted there, so nothing moves on screen.
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!at || choice || auto.on || !ul || ul.getClientRects().length !== 0) return;
    setAuto((a) => ({ ...a, on: true }));
  }, [at, choice, auto.on, listRef]);
  // Not found in time, then found after all: the message goes, and a tapped Nearest is done.
  const failed = at && (locating === "timeout" || locating === "unavailable") ? null : locating;
  // Nearest shows as chosen while its position is on the way, and once it is here.
  const shown: Sort = sort === "nearest" && (at || failed === "busy") ? "nearest" : "newest";
  // On the way: the position isn't here yet (once it is, the sort and its hint show in the same change).
  const finding = failed === "busy" && !sorted;

  const hint = t.plural(
    cards.length,
    "Sorted the newest {count} item. To sort everything in one spot, move the map there and tap Search this area.",
    "Sorted the newest {count} items. To sort everything in one spot, move the map there and tap Search this area.",
  );
  // Read out when a sort by distance is done (with the hint when the list is cut off: it isn't a live line).
  const [said, setSaid] = useState("");
  function sayDone() {
    setSaid("");
    requestAnimationFrame(() => setSaid(cutOff ? `${t("Sorted by distance.")} ${hint}` : t("Sorted by distance.")));
  }
  useEffect(() => {
    if (!at || !late.current) return;
    late.current = false;
    sayDone();
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps -- once, when the late answer lands

  async function choose(value: string) {
    // Tapping the chosen one again gives "" (nothing chosen): it stays chosen.
    if (!SORTS.includes(value as Sort)) return;
    const v = value as Sort;
    setMoved(true);
    setChoice(v);
    chosenInTab = v;
    setSaid("");
    late.current = false;
    const ask = ++asked.current;
    if (v === "newest") return setLocating(null);
    if (at) {
      setLocating(null);
      return sayDone();
    }
    setLocating("busy");
    try {
      await readPosition();
      if (ask !== asked.current) return;
      setLocating(null);
      sayDone();
    } catch (e) {
      if (ask !== asked.current) return;
      if (e === "denied") {
        setChoice(null);
        chosenInTab = null;
      } else late.current = true;
      setLocating(e as PositionError);
    }
  }

  return (
    <div className="space-y-4">
      {cards.length > 1 && (
        <div className="space-y-2">
          <ToggleGroup
            type="single"
            spacing={0}
            value={shown}
            onValueChange={choose}
            aria-label={t("Sort items")}
            className={cn(SEGMENTED_TRACK, "sm:max-w-xs")}
          >
            <SegmentedThumb count={SORTS.length} index={SORTS.indexOf(shown)} moved={moved} />
            <ToggleGroupItem value="newest" className={SEGMENTED_ITEM}>
              {t("Newest")}
            </ToggleGroupItem>
            <ToggleGroupItem value="nearest" className={SEGMENTED_ITEM} aria-busy={finding || undefined}>
              {/* Finding the position: shown in the segment, so nothing below moves for it. */}
              {finding && <Spinner role="presentation" aria-label={undefined} aria-hidden />}
              {t("Nearest")}
            </ToggleGroupItem>
          </ToggleGroup>
          {/* Read out only (the spinner in the segment shows it, so nothing below moves). Always on the page, so
              a retry's "Finding your location…" is read too: a live region that arrives with its text isn't (F25). */}
          <p role="status" className="sr-only">
            {finding ? t("Finding your location…") : said}
          </p>
          {failed === "denied" ? (
            <div role="alert" className="space-y-2 text-sm">
              <p className="font-bold text-destructive">{t("Location is off for this site, so Nearest can't sort by distance.")}</p>
              <p>{t("On iPhone or iPad: open Settings, then Apps, then Safari, then Location, and choose Ask or Allow. Also make sure Location Services (in Privacy & Security) is on for Safari Websites. Then reload this page and try again.")}</p>
              <p>{t("In Chrome: tap the icon next to the web address, open Permissions (or Site settings), and allow Location. Then try again.")}</p>
            </div>
          ) : failed === "timeout" || failed === "unavailable" ? (
            <p role="alert" className="text-sm font-bold text-destructive">
              {t("We couldn't find your location, so the list stays on Newest. Try again in a moment.")}
            </p>
          ) : (
            // After a tap it comes with the reorder, faded in once the cards have moved past it (globals.css,
            // data-slot). A list that opens sorted shows it with its first frame, still.
            sorted &&
            cutOff && (
              <p data-slot={moved ? "sort-hint" : undefined} className="text-sm">
                {hint}
              </p>
            )
          )}
        </div>
      )}
      <PositionOrder value={!!sorted}>
        <DistanceFrom value={sorted}>
          <ul ref={listRef} className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {list.map((c) => (
              <li key={c.id}>{c.card}</li>
            ))}
          </ul>
        </DistanceFrom>
      </PositionOrder>
    </div>
  );
}
