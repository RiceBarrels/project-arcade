"use client";

import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type Ref } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { CheckField } from "@/components/check-field";
import { ComboboxContent } from "@/components/combobox-content";
import { cellMetres } from "@/components/map-kit";
import { readPosition, useMyPosition, useWatchPosition, type MyPosition, type PositionError } from "@/components/my-position";
import { PlaceDataCredit } from "@/components/place-data-credit";
import { Button } from "@/components/ui/button";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor } from "@/components/ui/popover";
import { useT } from "@/i18n/client";
import { browserGeocoder, type AreaLabel } from "@/lib/geocode/browser";
import type { AddressResult, GeocodeErrorCode } from "@/lib/geocode/types";
import { ADDRESS_MAX, cleanAddress, distanceKm, isSearchable, type Cell } from "@/lib/location";
import { cn } from "@/lib/utils";
import {
  ADDRESS_NO_MATCH,
  ADDRESS_RATE,
  ADDRESS_REQUIRED,
  ADDRESS_UNAVAILABLE,
  LOCATING,
  LOCATION_DENIED,
  LOCATION_ROUGH,
  LOCATION_TIMEOUT,
  LOCATION_UNAVAILABLE,
  LOOKING_UP,
  MAP_FAILED,
  SPOT_ADD_NUMBER,
  SPOT_CHECK_WORDS,
  SPOT_MOVED,
  SPOT_NEEDED,
  SPOT_NO_ADDRESS,
  SPOT_ZOOM_IN,
  WHO_SEES_WHAT,
  WIDE_STILL_ON,
} from "./address-copy";
import { LazyPickerMap, MAP_FRAME, MapMessage } from "./lazy-map";
import type { MapView, PickerMapHandle } from "./picker-map";

// The listing form's meeting place (docs/copy-en.md 37.1): a map with a pin
// fixed in the middle. The lender moves the map under the pin, then taps
// "Use this spot"; that fills in the address there, which they can edit
// (it's what the approved borrower gets). Lookups go through 1号's browser
// geocoder (lib/geocode/browser.ts: the public Nominatim, with our server's
// LocationIQ as its fallback), which keeps Nominatim's usage policy: one
// queue, cached answers, nothing while typing, nothing on its own.
// - The search box above the map moves the map; it never sets the spot. It
//   searches only when asked (Enter or the Search button), never while typing,
//   and lists up to 5 places to pick from; picking one moves there.
// - "Use my current location" only centres the map: one reading, from the
//   tap only, and only where the browser has location and the page is secure
//   (after hydration). A rough one (over 300 m) shows the area around it.
//   The position stays in the browser (components/my-position.ts). No lookup.
// - A position already known (Home's ask, Near me, the dot) opens the map on
//   its street area (ME_ZOOM), farther out than "Use this spot" takes: the
//   lender zooms in to their meeting place first.
// - "Use this spot" takes the middle of the map (6 decimals, never coarser).
//   The street there is asked for only then (reverseSpot sends a coarser
//   point), and not at all when the pin is still on the picked search result,
//   or when the lender's own words are kept: they typed in the address box
//   and the spot moved less than NUDGE_M. Moving the map after that makes the
//   spot stale (the hidden lat and lng go blank) until it is used again.
// - The public area is then shaded on the map: its cells, asked once per
//   spot in use (our server, no outside lookup). Its name is asked once, at
//   Next, Done or Publish (confirm), for the area in use.
// - The wider-area choice, and the note when the area had to be the wider one.
// Posted as hidden fields: address, lat, lng, wide, and the area's name and
// cell when they were found here (area_label, area_cell; empty: the server
// names it). Nothing loads, and no lookup starts, until `active`; none on a
// map move or on opening.

/** The stored meeting place (edit). */
export type AddressValue = { address: string; lat: number; lng: number; wide: boolean };

/** What the field holds (onChange): the point as posted (at most 6 decimals) and the public cells, for the overview's preview. */
export type AddressChoice = { address: string; lat: string; lng: string; wide: boolean; cell: Cell | null; wideCell: Cell | null };

type Result = "ok" | "stopped" | "error";

export type AddressFieldHandle = {
  /**
   * Next and publish: "ok" (a spot and an address), "stopped" (the address for
   * the spot just came in: check it), or "error" (shown in the field, with
   * focus on what to fix).
   */
  confirm(): Promise<Result>;
  /** The former name of confirm. */
  locate(): Promise<Result>;
};

type Point = { lat: number; lng: number };
type Shown = { center: Point; zoom: number };
// Texts are English source strings (address-copy.ts), translated when shown.
// `said`: already in the page's language (a count), shown as is.
type Line = { kind: "busy"; text: string } | { kind: "note"; text: string; said?: boolean } | { kind: "error"; text: string; retry?: boolean; help?: boolean };

const MAX_ACCURACY_M = 300;
/** Where a found place or a precise position opens: streets and doors. */
const SPOT_ZOOM = 17;
/**
 * Editing: the stored spot opens with its whole shaded area in view, the pin
 * in the middle. The area isn't known until /api/geocode answers, so the view
 * is sized for the farthest it can be: the spot can sit up to about 0.7 of a
 * cell from the area's centre, plus the area's radius (map-kit cellMetres).
 * No second move when the area comes.
 */
const EDIT_FIT = 1.7;
/**
 * Opening on a position this form didn't just ask for (Home's ask, Near me,
 * the dot's watch): the street area, farther out than MIN_SPOT_ZOOM, so "Use
 * this spot" first asks to zoom in, as for any spot (owner, 2026-11-03). A
 * rough one shows its accuracy circle, and at least ME_METRES around it: about
 * zoom 13 at most in this field's map (its shorter side is 320px at most:
 * picker-map.tsx zoomFor), wherever on Earth.
 */
const ME_ZOOM = 13;
const ME_METRES = 1250;
/** Below this the pin covers too much ground to use. */
const MIN_SPOT_ZOOM = 14;
/** A move this small keeps the address the lender typed. */
const NUDGE_M = 100;

const ERROR_TEXT: Record<GeocodeErrorCode, string> = {
  no_match: ADDRESS_NO_MATCH,
  rate_limited: ADDRESS_RATE,
  unavailable: ADDRESS_UNAVAILABLE,
  invalid: ADDRESS_UNAVAILABLE,
  signed_out: ADDRESS_UNAVAILABLE,
};

const POSITION_TEXT: Record<PositionError, string> = {
  denied: LOCATION_DENIED,
  timeout: LOCATION_TIMEOUT,
  unavailable: LOCATION_UNAVAILABLE,
};

/** Where a position this form didn't just ask for opens the map (ME_ZOOM). */
function autoView(me: MyPosition): MapView {
  return me.accuracy > MAX_ACCURACY_M
    ? { lat: me.lat, lng: me.lng, metres: Math.max(me.accuracy, ME_METRES) }
    : { lat: me.lat, lng: me.lng, zoom: ME_ZOOM };
}

const noSubscribe = () => () => {};
const normal = (s: string) => s.replace(/\s+/g, " ").trim();
const round6 = (x: number) => Number(x.toFixed(6));
const at6 = (p: Point) => ({ lat: round6(p.lat), lng: round6(p.lng) });
const same = (a: Point, b: Point) => round6(a.lat) === round6(b.lat) && round6(a.lng) === round6(b.lng);
const keyOf = (p: Point) => `${round6(p.lat)},${round6(p.lng)}`;
const cellText = (c: Cell) => `${c.lat},${c.lng},${c.step}`;

export function AddressField({
  id,
  initial,
  active = true,
  autoWide = false,
  invalid = false,
  describedBy,
  onChange,
  nominatim = false,
  itemId,
  ref,
}: {
  /** The address box's id (the form's label and its errors point at it). */
  id: string;
  /** The stored meeting place (edit), or null. */
  initial: AddressValue | null;
  /** On screen: until then no map and no requests (the wizard keeps hidden steps mounted). */
  active?: boolean;
  /** The server switched the wider area on (no neighbourhood or town name found). */
  autoWide?: boolean;
  /** The form shows an error for this field (its own text, next to the field). */
  invalid?: boolean;
  /** The form's ids for this field's helper and error (on the address box). */
  describedBy?: string;
  /** The spot and address as they change; null without a spot in use. */
  onChange?: (value: AddressChoice | null) => void;
  /** The server's switch: lookups from this browser go to the public Nominatim first (else our server only). */
  nominatim?: boolean;
  /** The listing being edited: its preview cell is worked out as saving will (supabase/25). */
  itemId?: string;
  ref?: Ref<AddressFieldHandle>;
}) {
  const t = useT();
  // cmdk sets its own ids on the list and its options (it overwrites any passed in), so the box points at
  // the ids it really rendered, read back after each change (F2).
  const listRef = useRef<HTMLDivElement | null>(null);
  // The list arrives a render after the box opens (the popover mounts it): its arrival runs the read again.
  const [listIn, setListIn] = useState(false);
  const onList = useCallback((el: HTMLDivElement | null) => {
    listRef.current = el;
    setListIn(!!el);
  }, []);
  const [listIds, setListIds] = useState<{ list?: string; active?: string }>({});
  const searchRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLInputElement>(null);
  const spotButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const locateButtonRef = useRef<HTMLButtonElement>(null);
  const mapRef = useRef<PickerMapHandle>(null);
  // The tab's one geocoder (its queue and cache are shared by every lookup here).
  const geo = useMemo(() => browserGeocoder(nominatim), [nominatim]);
  const geoNow = useRef(geo);
  // The listing being edited stays the same for a mounted field.
  const itemIdNow = useRef(itemId);
  useEffect(() => {
    geoNow.current = geo;
  });

  // Loaded once shown; it stays (a later step leaves it mounted and hidden).
  const [loaded, setLoaded] = useState(active);
  if (active && !loaded) setLoaded(true);
  const [mapFailed, setMapFailed] = useState(false);

  // The search box.
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AddressResult[]>([]);
  // The words the listed results are for (Search again with them just reopens the list).
  const listedFor = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeItem, setActiveItem] = useState("");
  const [searchLine, setSearchLine] = useState<Line | null>(null);
  // The search words as they are now (an awaited answer sees older state): an answer for other words is dropped.
  const queryNow = useRef(query);
  // The search on its way (Enter or Search): typing cancels it, and asking again with the same words waits for it.
  const lookup = useRef<{ q: string; controller: AbortController; done: Promise<boolean> } | null>(null);
  // Where the search took the map, with its address: used for the spot there without a lookup.
  const named = useRef<AddressResult | null>(null);

  // The map: its middle and zoom after each move (or where the search and location put it, without a map).
  const [shown, setShown] = useState<Shown | null>(null);
  // The person, the search or the location moved it: a position coming in later no longer moves it.
  const touched = useRef(false);
  const [locLine, setLocLine] = useState<Line | null>(null);
  const locLineNow = useRef(locLine);
  // Each location tap; a newer tap, a search or a drag makes an older answer stale.
  const locating = useRef(0);
  const me = useMyPosition();
  useWatchPosition(loaded && active);
  // The browser can be asked for its position here (after hydration only).
  const canLocate = useSyncExternalStore(noSubscribe, () => "geolocation" in navigator && window.isSecureContext, () => false);

  // The spot in use and its address.
  const startSpot = initial ? at6(initial) : null;
  const [spot, setSpot] = useState<Point | null>(startSpot);
  const spotNow = useRef(startSpot);
  // The stored spot and area size (editing), as the field opened.
  const storedNow = useRef(startSpot && initial ? { ...startSpot, wide: initial.wide } : null);
  const [text, setText] = useState(initial?.address ?? "");
  const textNow = useRef(text);
  // The words this field last filled in; anything else in the box is the lender's own. A stored address counts as their own.
  const filled = useRef("");
  const [spotLine, setSpotLine] = useState<Line | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  // The address lookup for the spot: typing in the box or a new spot cancels it; confirm() waits for it.
  const reversing = useRef<{ controller: AbortController; done: Promise<boolean> } | null>(null);
  // Addresses already looked up for a point (null: none there), so the same spot never costs twice.
  const found = useRef(new Map<string, string | null>());
  const [wide, setWide] = useState(initial?.wide ?? false);
  const [cells, setCells] = useState<{ key: string; cell: Cell; wideCell: Cell } | null>(null);
  const cellsNow = useRef(cells);
  // The cells asked for, once per spot (by its key); confirm() waits for one still on its way.
  const cellsAsked = useRef(new Map<string, Promise<void>>());
  // The area's name for the area in use, asked once at confirm() (key: its cell and wide); null: the server names it.
  const [areaName, setAreaName] = useState<{ key: string; value: AreaLabel | null } | null>(null);
  const areaNameNow = useRef(areaName);
  const wideNow = useRef(initial?.wide ?? false);
  // The lender ticked or unticked "wider area" in this visit.
  const [wideSet, setWideSet] = useState(false);
  // Show the whole shaded area once it comes (a new spot, the other area size).
  const showArea = useRef(false);
  // Read out: the spot set, the map moved by the search.
  const [said, setSaid] = useState("");

  const stale = !!spot && !!shown && !same(shown.center, spot);
  const shownNow = useRef(shown);
  const staleNow = useRef(stale);
  useEffect(() => {
    shownNow.current = shown;
    staleNow.current = stale;
    wideNow.current = wide;
    locLineNow.current = locLine;
  });

  const cancelLookup = () => {
    lookup.current?.controller.abort();
    lookup.current = null;
  };
  const cancelReverse = () => {
    reversing.current?.controller.abort();
    reversing.current = null;
  };
  useEffect(
    () => () => {
      cancelLookup();
      cancelReverse();
    },
    [],
  );

  /** Said again even when the words are the same. */
  function say(words: string) {
    setSaid("");
    requestAnimationFrame(() => setSaid(words));
  }

  function changeQuery(value: string) {
    queryNow.current = value;
    setQuery(value);
  }

  function changeText(value: string) {
    textNow.current = value;
    setText(value);
  }

  function fill(words: string) {
    filled.current = words;
    changeText(words);
  }

  /** Moves the map; without one, the spot to use is simply that point. */
  const goTo = useCallback(
    (view: MapView) => {
      if (mapRef.current && !mapFailed) return mapRef.current.goTo(view);
      setShown({ center: { lat: view.lat, lng: view.lng }, zoom: "zoom" in view ? view.zoom : 0 });
    },
    [mapFailed],
  );

  /** The map goes to a found place. */
  function moveTo(r: AddressResult) {
    named.current = r;
    touched.current = true;
    locating.current++;
    setLocLine(null);
    goTo({ lat: r.lat, lng: r.lng, zoom: SPOT_ZOOM });
    say(t("Map moved to {label}", { label: r.label }));
  }

  function pick(r: AddressResult) {
    cancelLookup();
    changeQuery(r.label);
    listedFor.current = normal(r.label);
    setOpen(false);
    setSearchLine(null);
    moveTo(r);
  }

  /**
   * Enter or Search: up to 5 places for the typed words, listed to pick from.
   * Never while typing (Nominatim's policy). The same words again reopen the list.
   */
  function search() {
    const q = normal(queryNow.current);
    if (!q) return;
    if (!isSearchable(q)) return setSearchLine({ kind: "error", text: ADDRESS_NO_MATCH });
    if (lookup.current?.q === q) return;
    if (listedFor.current === q && results.length) return setOpen(true);
    cancelLookup();
    setOpen(false);
    setSearchLine({ kind: "busy", text: LOOKING_UP });
    const controller = new AbortController();
    const done = (async () => {
      let res;
      try {
        res = await geoNow.current.search(q, controller.signal);
      } catch {
        // Cancelled by typing (that clears its own line), or stopped by something else: no busy line left (F6).
        if (!controller.signal.aborted) {
          if (lookup.current?.controller === controller) lookup.current = null;
          setSearchLine((l) => (l?.kind === "busy" ? null : l));
        }
        return false;
      }
      // The words changed while the answer was on its way: it isn't theirs.
      if (controller.signal.aborted || normal(queryNow.current) !== q) return false;
      if (lookup.current?.controller === controller) lookup.current = null;
      if (res.ok && res.value.length) {
        // Read out politely, whatever has focus (a VoiceOver double-tap on Search keeps it on the button).
        const n = res.value.length;
        setSearchLine({ kind: "note", said: true, text: t.plural(n, "{count} place found", "{count} places found") });
        setResults(res.value);
        listedFor.current = q;
        setActiveItem("r0");
        setOpen(true);
        return true;
      }
      setResults([]);
      listedFor.current = null;
      setSearchLine({ kind: "error", text: ERROR_TEXT[res.ok ? "no_match" : res.error] });
      return false;
    })();
    lookup.current = { q, controller, done };
  }

  async function locateMe() {
    // Already asking (the button stays enabled, so focus stays): the answer on its way serves this press too.
    if (locLineNow.current?.kind === "busy") return;
    const tap = ++locating.current;
    locLineNow.current = { kind: "busy", text: LOCATING };
    setLocLine(locLineNow.current);
    try {
      const p = await readPosition({ precise: true });
      if (tap !== locating.current) return;
      touched.current = true;
      named.current = null;
      const rough = p.accuracy > MAX_ACCURACY_M;
      goTo(rough ? { lat: p.lat, lng: p.lng, metres: p.accuracy } : { lat: p.lat, lng: p.lng, zoom: SPOT_ZOOM });
      setLocLine(rough ? { kind: "note", text: LOCATION_ROUGH } : null);
    } catch (e) {
      if (tap !== locating.current) return;
      const code = e as PositionError;
      setLocLine({ kind: "error", text: POSITION_TEXT[code] ?? LOCATION_UNAVAILABLE, retry: code === "timeout", help: code === "denied" });
    }
  }

  // A position the browser already allows (or one given on another page) opens the map on its street area, until
  // the person moves it.
  const meReady = !!me && !!shown;
  useEffect(() => {
    if (!meReady || touched.current || spotNow.current || !me) return;
    touched.current = true;
    goTo(autoView(me));
  }, [meReady, me, goTo]);

  function onMapMove(center: Point, zoom: number, byHand: boolean) {
    const was = shownNow.current;
    setShown({ center, zoom });
    // Moved away from the spot: its news gives way to the reminder that the map moved. Only a real move: a
    // resize (the step coming into view) ends a "move" in place, and must not clear an error being shown.
    const moved = byHand || !was || !same(center, was.center);
    if (moved && spotNow.current && !same(center, spotNow.current)) setSpotLine((l) => (l?.kind === "busy" ? l : null));
    if (!byHand) return;
    touched.current = true;
    // The person took over: a location still on its way doesn't move the map any more.
    if (locating.current && locLine?.kind === "busy") {
      locating.current++;
      setLocLine(null);
    }
  }

  /** "Use this spot": the middle of the map, and the address there. */
  function takeSpot() {
    const now = mapRef.current && !mapFailed ? mapRef.current.settle() : shownNow.current && { ...shownNow.current.center, zoom: shownNow.current.zoom };
    if (!now) return setSpotLine({ kind: "note", text: mapFailed ? MAP_FAILED : SPOT_NEEDED });
    const p = at6(now);
    const before = spotNow.current;
    const again = !!before && same(before, p);
    // Too rough to use, unless it fine-tunes the spot in use (within about a fine area of it: the map was
    // stepped back to show that area). Without a map (only a rough position) there is nothing to zoom: search.
    const nudge = !!before && distanceKm(before, p) * 1000 <= cellMetres({ step: 0.01 });
    if (!again && !nudge && now.zoom < MIN_SPOT_ZOOM) {
      setSpotLine({ kind: "note", text: mapRef.current && !mapFailed ? SPOT_ZOOM_IN : MAP_FAILED });
      return;
    }
    // The same spot again while its address is still being looked up: that lookup answers this tap too
    // (cancelling it would keep the words of the spot before, F5). A different spot starts over.
    if (again && reversing.current) return;
    if (!again) showArea.current = true;
    cancelReverse();
    spotNow.current = p;
    setSpot(p);
    setShown({ center: p, zoom: now.zoom });
    setSpotLine(null);
    setAddressError(null);
    setLocLine((l) => (l?.kind === "note" ? null : l));
    touched.current = true;

    // Kept: the words for this same spot, and the lender's own words unless the spot moved more than a nudge.
    // Their words typed before any spot are kept too (no lookup), with a reminder to check they match the pin.
    const words = normal(textNow.current);
    const own = words !== "" && words !== normal(filled.current);
    const keep = words !== "" && (before ? same(before, p) || (own && distanceKm(before, p) * 1000 <= NUDGE_M) : own);
    if (keep) {
      if (!before) setSpotLine({ kind: "note", text: SPOT_CHECK_WORDS });
      askCells(p, words);
      return void say(t("Meeting place set: {address}", { address: words }));
    }
    // On the picked search result: its own address, nothing sent. Else the street there, asked once per point.
    if (named.current && same(named.current, p)) return void settled(named.current.label, p);
    const there = found.current.get(keyOf(p));
    if (there !== undefined) return void settled(there, p, true);

    setSpotLine({ kind: "busy", text: LOOKING_UP });
    const controller = new AbortController();
    const done = (async () => {
      let res;
      try {
        res = await geoNow.current.reverseSpot(p.lat, p.lng, controller.signal);
      } catch {
        // Cancelled here (typing in the box, a newer spot), or stopped by something else: then no busy line is
        // left, and the same spot can be asked again (F6).
        if (!controller.signal.aborted) {
          if (reversing.current?.controller === controller) reversing.current = null;
          setSpotLine((l) => (l?.kind === "busy" ? null : l));
        }
        return false;
      }
      if (controller.signal.aborted) return false;
      if (reversing.current?.controller === controller) reversing.current = null;
      if (res.ok || res.error === "no_match") {
        const label = (res.ok && res.value.trim()) || null;
        found.current.set(keyOf(p), label);
        return settled(label, p, true);
      }
      // The spot stands; the address is typed in.
      fill("");
      setSpotLine({ kind: "error", text: ERROR_TEXT[res.error] });
      return false;
    })();
    reversing.current = { controller, done };
  }

  /**
   * The address for the spot (null: none there, so the box is left empty to type in). `street`: it came from
   * the coarse lookup at the spot, so the lender is asked to add the number or door.
   */
  function settled(label: string | null, p: Point, street = false) {
    fill(label ?? "");
    if (label) {
      setSpotLine(street ? { kind: "note", text: SPOT_ADD_NUMBER } : null);
      say(t("Meeting place set: {address}", { address: label }));
      askCells(p, label);
      return true;
    }
    setSpotLine({ kind: "note", text: SPOT_NO_ADDRESS });
    return false;
  }

  /** The spot's public cells (our server), asked once per spot, once there is an address to send with it. */
  function askCells(p: Point, words: string) {
    const key = keyOf(p);
    const address = cleanAddress(words);
    if (!address || cellsAsked.current.has(key)) return;
    const done = geoNow.current
      .cells(address, p.lat, p.lng, undefined, itemIdNow.current)
      .then((res) => {
        if (!res.ok) return;
        cellsNow.current = { key, cell: res.value.cell, wideCell: res.value.wideCell };
        setCells(cellsNow.current);
      })
      .catch(() => {});
    cellsAsked.current.set(key, done);
  }

  useImperativeHandle(ref, () => {
    async function confirm(): Promise<Result> {
      const waiting = reversing.current;
      const got = waiting ? await waiting.done : false;
      if (!spotNow.current) {
        setSpotLine({ kind: "error", text: SPOT_NEEDED });
        spotButtonRef.current?.focus();
        return "error";
      }
      // Where the pin is now: a glide after a flick is stopped first, so a map still moving counts as moved.
      const live = mapRef.current?.settle();
      if (live) setShown({ center: { lat: live.lat, lng: live.lng }, zoom: live.zoom });
      if (live ? !same(live, spotNow.current) : staleNow.current) {
        setSpotLine({ kind: "error", text: SPOT_MOVED });
        spotButtonRef.current?.focus();
        return "error";
      }
      if (!cleanAddress(textNow.current)) {
        setAddressError(ADDRESS_REQUIRED);
        addressRef.current?.focus();
        return "error";
      }
      // Editing, and neither the spot nor the area size changed: the stored name stands (the server keeps it for
      // an unchanged cell), so nothing is asked and no cell centre is sent.
      const stored = storedNow.current;
      if (stored && same(spotNow.current, stored) && wideNow.current === stored.wide) return got ? "stopped" : "ok";
      // The area's name, once for the area in use (the cells first, if still on their way).
      const key = keyOf(spotNow.current);
      askCells(spotNow.current, textNow.current);
      await cellsAsked.current.get(key);
      const c = cellsNow.current;
      if (c?.key === key) {
        const nameKey = `${cellText(wideNow.current ? c.wideCell : c.cell)}|${wideNow.current}`;
        if (areaNameNow.current?.key !== nameKey) {
          // Not found, or Nominatim off or blocked: null, and the server names it when the listing is saved.
          const r = await geoNow.current.areaLabel({ cell: c.cell, wideCell: c.wideCell }, wideNow.current).catch(() => null);
          const value = r?.ok ? r.value : null;
          areaNameNow.current = { key: nameKey, value };
          setAreaName(areaNameNow.current);
        }
      }
      return got ? "stopped" : "ok";
    }
    return { confirm, locate: confirm };
  }, []);

  // The public cells: asked once per spot in use (askCells). A stored spot (editing) asks once it's shown.
  const spotKey = spot ? keyOf(spot) : "";
  const haveCells = cells?.key === spotKey;
  useEffect(() => {
    if (loaded && startSpot && initial) askCells(startSpot, initial.address);
    // Once, when the field first shows.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const inUse = spot && !stale ? spot : null;
  const wideStill = !!initial?.wide && !!startSpot && !!spot && !same(startSpot, spot) && wide && !wideSet;
  const area = inUse && haveCells && cells ? (wide ? cells.wideCell : cells.cell) : null;
  // The area name found at confirm, only while it is still for the area in use.
  const named_ = area && areaName?.key === `${cellText(area)}|${wide}` ? areaName.value : null;

  // A new spot (or the other area size): the map steps back, the pin staying in the middle, until the
  // whole shaded area is in view. Zoom only: the spot stays in use.
  useEffect(() => {
    if (!area || !inUse || !showArea.current) return;
    showArea.current = false;
    goTo({ lat: inUse.lat, lng: inUse.lng, metres: distanceKm(inUse, area) * 1000 + cellMetres(area) });
  }, [area, inUse, goTo]);

  // onChange, when what it reports changed.
  const choice: AddressChoice | null = inUse
    ? { address: text.trim(), lat: String(inUse.lat), lng: String(inUse.lng), wide, cell: haveCells ? cells!.cell : null, wideCell: haveCells ? cells!.wideCell : null }
    : null;
  const choiceKey = JSON.stringify(choice);
  const reported = useRef<string | null>(null);
  const report = useRef(onChange);
  useEffect(() => {
    report.current = onChange;
    if (reported.current === choiceKey) return;
    reported.current = choiceKey;
    report.current?.(choiceKey === "null" ? null : (JSON.parse(choiceKey) as AddressChoice));
  });

  const activeIndex = activeItem ? Number(activeItem.slice(1)) : -1;
  useLayoutEffect(() => {
    const list = listRef.current;
    const next = open && list ? { list: list.id || undefined, active: list.querySelectorAll<HTMLElement>("[cmdk-item]")[activeIndex]?.id || undefined } : {};
    setListIds((cur) => (cur.list === next.list && cur.active === next.active ? cur : next));
  }, [open, listIn, results, activeIndex]);
  const searchLineId = `${id}-search-status`;
  const searchHelpId = `${id}-search-help`;
  const spotLineId = `${id}-spot-status`;
  const helperId = `${id}-helper`;
  const addressErrorId = `${id}-error`;
  const start: MapView | null = startSpot
    ? { ...startSpot, metres: EDIT_FIT * cellMetres({ step: initial?.wide ? 0.05 : 0.01 }) }
    : me
      ? autoView(me)
      : null;
  // The spot's line: its own news first, else the reminder that the map moved since.
  const spotShown: Line | null = spotLine ?? (stale ? { kind: "note", text: SPOT_MOVED } : null);

  return (
    <div className="space-y-3">
      {/* Search: moves the map there. */}
      <div className="space-y-2">
        <label htmlFor={`${id}-search`} className="block text-sm font-bold">
          {t("Find a place")}
        </label>
        <div className="flex gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverAnchor asChild>
            <Input
              ref={searchRef}
              id={`${id}-search`}
              // Text, not search: the browser's own clear button isn't in the theme.
              type="text"
              // Addresses are often in another script than the page (a Latin street name on an Arabic page).
              dir="auto"
              role="combobox"
              // A list, but only after a search is asked for (never while typing).
              aria-autocomplete="none"
              aria-expanded={open}
              aria-controls={listIds.list}
              aria-activedescendant={listIds.active}
              aria-invalid={searchLine?.kind === "error" || undefined}
              aria-describedby={`${searchHelpId} ${searchLineId}`}
              autoComplete="off"
              enterKeyHint="search"
              maxLength={ADDRESS_MAX}
              className="min-w-0 flex-1"
              placeholder={t("Type an address or place")}
              value={query}
              onChange={(e) => {
                // New words: an answer still on its way (for the old words) is dropped, and the list is theirs no more.
                cancelLookup();
                changeQuery(e.target.value);
                setOpen(false);
                setResults([]);
                listedFor.current = null;
                setSearchLine(null);
              }}
              onFocus={() => setOpen(results.length > 0)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  if (!results.length) return;
                  e.preventDefault();
                  setOpen(true);
                  const n = results.length;
                  const next = activeIndex < 0 ? 0 : (activeIndex + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
                  setActiveItem(`r${next}`);
                } else if (e.key === "Enter") {
                  // Never submits the form from here: picks, or searches the typed words.
                  e.preventDefault();
                  if (open && results[activeIndex]) pick(results[activeIndex]);
                  else search();
                } else if (e.key === "Escape" && open) {
                  e.preventDefault();
                  setOpen(false);
                }
              }}
            />
          </PopoverAnchor>
          <ComboboxContent
            anchorRef={searchRef}
            align="start"
            className="w-(--radix-popover-trigger-width) p-0"
            // Focus stays in the box while the suggestions are shown.
            onOpenAutoFocus={(e) => e.preventDefault()}
            onCloseAutoFocus={(e) => e.preventDefault()}
            // The box itself, and the Search button (the same words again keep the list), aren't "outside".
            onInteractOutside={(e) => {
              const target = e.target as Node | null;
              if (target === searchRef.current || (target && searchButtonRef.current?.contains(target))) e.preventDefault();
            }}
          >
            <Command shouldFilter={false} value={activeItem} onValueChange={setActiveItem}>
              {/* cmdk names its list from `label` (an aria-label here would be replaced by its default). */}
              <CommandList ref={onList} label={t("Search results")}>
                <CommandGroup>
                  {results.map((r, i) => (
                    <CommandItem key={`${r.lat},${r.lng},${r.label}`} value={`r${i}`} onSelect={() => pick(r)}>
                      <bdi>{r.label}</bdi>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </ComboboxContent>
        </Popover>
        {/* Not disabled while busy (focus would drop): pressed again it waits for the same search. Pressed
            from the keyboard or by assistive tech (no pointer: detail 0), focus goes back to the box, so the
            list's first place is read out when it opens; a tap leaves it (the phone keyboard stays down). */}
        <Button
          ref={searchButtonRef}
          type="button"
          variant="outline"
          aria-busy={searchLine?.kind === "busy" || undefined}
          onClick={(e) => {
            if (e.detail === 0) searchRef.current?.focus({ preventScroll: true });
            search();
          }}
        >
          {t("Search")}
        </Button>
        </div>
        <p id={searchHelpId} className="text-xs">
          {t("Results show after you press Search.")}
        </p>
        <LineText id={searchLineId} line={searchLine} />
        {/* The data's credit, next to its search (OpenStreetMap's licence, LocationIQ's terms). */}
        <PlaceDataCredit />
      </div>

      {canLocate && (
        <Button ref={locateButtonRef} type="button" variant="outline" onClick={locateMe} aria-busy={locLine?.kind === "busy" || undefined}>
          <LocateFixed aria-hidden />
          {t("Use my current location")}
        </Button>
      )}
      {/* Try again sits in the error it clears: focus first goes to the location button, which stays (F22). */}
      <LineText
        line={locLine}
        onRetry={() => {
          locateButtonRef.current?.focus({ preventScroll: true });
          void locateMe();
        }}
      />

      {!mapFailed && <p className="text-sm">{t("Move the map until the pin is on your meeting place, then tap Use this spot.")}</p>}
      <div className={cn("h-72 md:h-80", MAP_FRAME)}>
        {mapFailed ? (
          <MapMessage>{t(MAP_FAILED)}</MapMessage>
        ) : (
          loaded && (
            <LazyPickerMap
              handle={mapRef}
              start={start}
              cell={area}
              pin
              label={t("Map for choosing the meeting place")}
              onMove={onMapMove}
              onFail={() => setMapFailed(true)}
            />
          )
        )}
      </div>
      {area && <p className="text-sm">{t(WHO_SEES_WHAT)}</p>}

      <Button ref={spotButtonRef} type="button" onClick={takeSpot} aria-describedby={spotLineId}>
        <MapPin aria-hidden />
        {t("Use this spot")}
      </Button>
      <LineText id={spotLineId} line={spotShown} />

      <div className="space-y-2">
        <label id={`${id}-label`} htmlFor={id} className="block text-sm font-bold">
          {t("Address the borrower gets")}
        </label>
        <p id={helperId} className="text-xs">
          {t("You can add details, like the door or a landmark. Only the borrower you approve sees it.")}
        </p>
        <Input
          ref={addressRef}
          id={id}
          type="text"
          dir="auto"
          aria-labelledby={`${id}-label`}
          aria-invalid={addressError || invalid ? true : undefined}
          aria-describedby={[describedBy, helperId, addressError ? addressErrorId : null].filter(Boolean).join(" ")}
          autoComplete="street-address"
          // No address was found at the spot: the cells come once the lender has typed one (once per spot).
          onBlur={() => spotNow.current && askCells(spotNow.current, textNow.current)}
          maxLength={ADDRESS_MAX}
          value={text}
          onChange={(e) => {
            // The lender's own words: an address still on its way never replaces them.
            cancelReverse();
            changeText(e.target.value);
            setAddressError(null);
            setSpotLine((l) => (l?.kind === "busy" || l?.text === SPOT_NO_ADDRESS || l?.text === SPOT_ADD_NUMBER ? null : l));
          }}
        />
        {addressError && (
          <p id={addressErrorId} role="alert" className="text-sm font-bold text-destructive">
            {t(addressError)}
          </p>
        )}
      </div>

      <div>
        <CheckField
          id={`${id}-wide`}
          checked={wide}
          onChange={(on) => {
            setWideSet(true);
            setWide(on);
            showArea.current = true;
          }}
          helper={t("Anyone can see the area names of your listings on your profile.")}>
          {t("Show visitors who aren't signed in a wider area instead (about 5 km)")}
        </CheckField>
        {/* Editing a listing stored with the wider area, on a new spot, the box untouched: a stored tick can't
            say whether the lender chose it, so it is never unticked for them (that would make the public area
            more precise unseen, M1). They decide. Always on the page, so it is read when its words come. */}
        <p role="status" className="ps-8 text-sm not-empty:pt-1">
          {wideStill ? t(WIDE_STILL_ON) : null}
        </p>
      </div>
      {(autoWide || named_?.autoWide) && <p className="text-sm">{t("We couldn't find a neighbourhood name here, so visitors who aren't signed in see a wider area (about 5 km).")}</p>}

      <p role="status" className="sr-only">
        {said}
      </p>
      <input type="hidden" name="address" value={text.trim()} />
      <input type="hidden" name="lat" value={inUse ? String(inUse.lat) : ""} />
      <input type="hidden" name="lng" value={inUse ? String(inUse.lng) : ""} />
      <input type="hidden" name="wide" value={wide ? "on" : ""} />
      {/* The area's name found here for the area in use (empty: the server names it). */}
      <input type="hidden" name="area_label" value={named_ ? named_.label : ""} />
      <input type="hidden" name="area_cell" value={named_ ? cellText(named_.cell) : ""} />
    </div>
  );
}

/** A control's status line: busy and notes are read out politely, errors at once (with the location help or Try again). */
function LineText({ id, line, onRetry }: { id?: string; line: Line | null; onRetry?: () => void }) {
  const t = useT();
  if (line?.kind === "error") {
    return (
      <div id={id} role="alert" className="space-y-2 text-sm">
        <p className="font-bold text-destructive">{t(line.text)}</p>
        {line.help && (
          <>
            <p>{t("On iPhone or iPad: open Settings, then Apps, then Safari, then Location, and choose Ask or Allow. Also make sure Location Services (in Privacy & Security) is on for Safari Websites. Then reload this page and try again.")}</p>
            <p>{t("In Chrome: tap the icon next to the web address, open Permissions (or Site settings), and allow Location. Then try again.")}</p>
          </>
        )}
        {line.retry && onRetry && (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            {t("Try again")}
          </Button>
        )}
      </div>
    );
  }
  return (
    <p id={id} role="status" className="text-sm empty:hidden">
      {line ? (line.kind === "note" && line.said ? line.text : t(line.text)) : null}
    </p>
  );
}
