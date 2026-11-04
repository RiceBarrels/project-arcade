"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { LocateFixed } from "lucide-react";
import {
  GeoJSONSource,
  LngLat,
  LngLatBounds,
  Map as MapLibre,
  NavigationControl,
  setWorkerUrl,
  type IControl,
  type LayerSpecification,
  type MapGeoJSONFeature,
  type StyleSpecification,
} from "maplibre-gl";
import { AREA_FILL_OPACITY, groundRadius, meLayers, meSource, metresAtZoom0, paint, themeColours, useDark, WORKER_URL, type MapColours } from "@/components/map-kit";
import { canAsk, readPosition, useMyPosition, useWatchPosition, type MyPosition, type PositionError } from "@/components/my-position";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { useRouter, useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import type { MapPoint } from "@/lib/data/browse";
import { boxAround, formatBbox, nearestWithin, NEAR_ME_STEP, roundTo, snapBbox, type LatLng } from "@/lib/location";
import lightStyle from "@/public/map-style-light.json";
import darkStyle from "@/public/map-style-dark.json";

// The catalogue map on the home page (docs: the location design, section 7).
// Loaded only when the Map tab opens (components/area-map-loader.tsx), so
// MapLibre, its CSS and the tile host cost nothing on the list view. Each item
// is its public area (a cell, never an exact point): a translucent circle
// about one cell wide, growing with the zoom; areas close together are a
// counted circle. A counted circle opens closer; at full zoom (several items
// in one area) it lists them in a popover; an area alone opens its item.
//
// The map always shows: an empty selection gets a status card over it, the
// newest 1000 a notice. It opens where it was left (F9); else, when the
// visitor's position is known (Home's ask, Near me) and no area is chosen, on
// their area: the position rounded to 0.1 degree (about 11 km), zoomed out
// just enough to show the nearest item, at zoom 10 or less; else on every
// area; else on the world. A position that comes after it opened moves it
// there once, only if it was built fresh and nothing has been done in it yet
// (a press, a key, the wheel, focus), no area is chosen and no list of items
// is open. Near me moves the map to the visitor's rough position (the same
// rounding; it shows only where the browser can be asked). The position is
// never kept or sent anywhere, and the tiles only show its rounded area.
// "Search this area" appears once the map was moved by hand (never after our
// own moves) and narrows the list to the visible area (?bbox, rounded outward
// by lib/location.ts). The style files are
// bundled here (proxy.ts sends unknown top-level files to the 404 page); the
// base map keeps the files' colours, the areas are painted from the theme
// tokens. Copy: docs/copy-en.md section 37.6.

/** Areas are about 1 km: closer than this would only show streets around an approximate point. */
const MAX_ZOOM = 13;
/** An empty map opens on the world (worldwide site). */
const WORLD = { center: [0, 20] as [number, number], zoom: 1 };
/** The first view, and a refit after a filter change: every area, not closer than this. */
const FIT = { padding: 56, maxZoom: 11 };
/** Items listed in the popover of one area; the rest are counted. */
const LEAVES = 20;
/** Near me, and opening on the visitor's area: the position rounded to NEAR_ME_STEP (lib/location.ts), at this zoom at most. */
const NEAR_ME_ZOOM = 10;

/**
 * An area's circle: about one cell (step degrees, x 111 km) in radius at every
 * zoom, so it covers the ground the item may be anywhere in; never under 14px
 * (a 28px target) when zoomed far out.
 */
const CELL_RADIUS = groundRadius("r0", MAX_ZOOM, 14);

function areaLayers(c: MapColours): LayerSpecification[] {
  return [
    {
      id: "cell",
      type: "circle",
      source: "places",
      filter: ["!", ["has", "point_count"]],
      paint: paint({
        "circle-color": c.primary,
        "circle-opacity": AREA_FILL_OPACITY,
        "circle-stroke-color": c.primary,
        "circle-stroke-width": 2,
        "circle-radius": CELL_RADIUS,
      }),
    },
    {
      id: "clusters",
      type: "circle",
      source: "places",
      filter: ["has", "point_count"],
      paint: paint({
        "circle-color": c.primary,
        "circle-stroke-color": c.background,
        "circle-stroke-width": 2,
        "circle-radius": ["interpolate", ["linear"], ["sqrt", ["get", "point_count"]], 1, 16, 10, 30],
      }),
    },
    {
      id: "cluster-count",
      type: "symbol",
      source: "places",
      filter: ["has", "point_count"],
      layout: {
        "text-field": ["get", "point_count_abbreviated"],
        "text-font": ["Noto Sans Bold"],
        "text-size": 14,
        "text-allow-overlap": true,
        "text-ignore-placement": true,
      },
      paint: paint({ "text-color": c.onPrimary }),
    },
  ];
}

/** The base style with this page's areas, clustered, and the visitor's dot, in the theme's colours. */
function styleWith(dark: boolean, points: MapPoint[], me: MyPosition | null): StyleSpecification {
  const base = (dark ? darkStyle : lightStyle) as unknown as StyleSpecification;
  const colours = themeColours();
  return {
    ...base,
    layers: [...base.layers, ...areaLayers(colours), ...meLayers(colours, MAX_ZOOM)],
    sources: {
      ...base.sources,
      me: meSource(me),
      places: {
        type: "geojson",
        cluster: true,
        clusterRadius: 44,
        clusterMaxZoom: MAX_ZOOM,
        data: {
          type: "FeatureCollection",
          features: points.map((p) => ({
            type: "Feature",
            geometry: { type: "Point", coordinates: [p.lng, p.lat] },
            properties: {
              id: p.id,
              title: p.title,
              r0: metresAtZoom0(p.step * 111_000, p.lat),
            },
          })),
        },
      },
    },
  };
}

const keyOf = (me: MyPosition | null) => (me ? `${me.lat},${me.lng},${Math.round(me.accuracy)}` : "");

function boundsOf(points: MapPoint[]) {
  const bounds = new LngLatBounds();
  for (const p of points) bounds.extend([p.lng, p.lat]);
  return bounds;
}

type View = { center: [number, number]; zoom: number };
type Camera = View | { bounds: LngLatBounds; fitBoundsOptions: { padding: number; maxZoom: number } };

/** The visitor's area, rounded (about 11 km). */
const areaOf = (me: LatLng): LatLng => ({ lat: roundTo(me.lat, NEAR_ME_STEP), lng: roundTo(me.lng, NEAR_ME_STEP) });

/** Near me: the rounded area at NEAR_ME_ZOOM. */
function nearMeView(me: LatLng): View {
  const c = areaOf(me);
  return { center: [c.lng, c.lat], zoom: NEAR_ME_ZOOM };
}

/**
 * Opening on the visitor: their rounded area in the middle, zoomed out just
 * enough to show the nearest item (never closer than NEAR_ME_ZOOM); a box
 * that would cross the 180th meridian falls back to the whole world's zoom.
 */
function meCamera(me: LatLng, points: MapPoint[]): Camera {
  const c = areaOf(me);
  const nearest = nearestWithin(points, c, Number.POSITIVE_INFINITY, 1)[0];
  const box = nearest ? boxAround(c, nearest) : null;
  if (box) return { bounds: new LngLatBounds([box.west, box.south], [box.east, box.north]), fitBoundsOptions: { padding: FIT.padding, maxZoom: NEAR_ME_ZOOM } };
  return { center: [c.lng, c.lat], zoom: nearest ? 1 : NEAR_ME_ZOOM };
}

/** A camera as the view this map would show for it (for our own moves, which need a centre and a zoom). */
function viewOf(map: MapLibre, cam: Camera): View {
  if ("center" in cam) return cam;
  const to = map.cameraForBounds(cam.bounds, cam.fitBoundsOptions);
  const c = cam.bounds.getCenter();
  return to?.center && to.zoom !== undefined ? { center: LngLat.convert(to.center).toArray(), zoom: to.zoom } : { center: [c.lng, c.lat], zoom: NEAR_ME_ZOOM };
}

const noSubscribe = () => () => {};

/** A MapLibre control slot that React renders into (Near me sits with the zoom buttons). */
class Slot implements IControl {
  constructor(private onHost: (el: HTMLElement | null) => void) {}
  el = document.createElement("div");
  onAdd() {
    this.el.className = "maplibregl-ctrl";
    this.onHost(this.el);
    return this.el;
  }
  onRemove() {
    this.onHost(null);
    this.el.remove();
  }
}

type Locate = "idle" | "locating" | PositionError;
type Leaves = { x: number; y: number; items: { id: string; title: string }[]; more: number };

export default function AreaMap({
  points,
  capped,
  filtersOn,
  clearHref,
  areaChosen,
  onFail,
}: {
  points: MapPoint[];
  /** Only the newest points came (MAP_POINTS_LIMIT): say so. */
  capped: boolean;
  /** A category, words, Free or Ready is on (an empty map then offers to clear them). */
  filtersOn: boolean;
  /** The map without those filters. */
  clearHref: string;
  /** "Search this area" is on (?bbox): the same place offers "Show all areas". */
  areaChosen: boolean;
  /** WebGL missing, or the tile host unreachable before the first render. */
  onFail: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibre | null>(null);
  // The first style has loaded: only then can a new one be diffed in place. Until then the latest change waits.
  const styleReady = useRef(false);
  const waitingStyle = useRef<(() => void) | null>(null);
  const dark = useDark();
  const router = useRouter();
  const t = useT();
  const [nearMeHost, setNearMeHost] = useState<HTMLElement | null>(null);
  // Near me only where the browser can be asked (the API, and https): after hydration.
  const canLocate = useSyncExternalStore(noSubscribe, canAsk, () => false);
  const [locate, setLocate] = useState<Locate>("idle");
  const [leaves, setLeaves] = useState<Leaves | null>(null);
  // Moved by hand since the last "Search this area" (or since it opened).
  const [movedByHand, setMovedByHand] = useState(false);
  const [said, setSaid] = useState("");
  // Across the date line there is no box to search: say so instead.
  const [noBox, setNoBox] = useState(false);
  // The visitor's dot: shown once their position is known in this tab (Home's ask, Near me, the browser's
  // own yes), kept current while the map is open.
  const me = useMyPosition();
  useWatchPosition(true);
  // MapLibre's own labels in the page language (copy sections 28.1 and 37.6).
  // The canvas gets the short "Map": the region around it already carries
  // the long name, so screen readers don't hear it twice.
  const [initial] = useState(() => ({
    dark,
    points,
    me,
    locale: {
      "Map.Title": t("Map"),
      "NavigationControl.ZoomIn": t("Zoom in"),
      "NavigationControl.ZoomOut": t("Zoom out"),
      "AttributionControl.ToggleAttribution": t("Show map credits"),
      "CooperativeGesturesHandler.WindowsHelpText": t("Use Ctrl + scroll to zoom the map"),
      "CooperativeGesturesHandler.MacHelpText": t("Use ⌘ + scroll to zoom the map"),
      "CooperativeGesturesHandler.MobileHelpText": t("Use two fingers to move the map"),
    },
  }));
  // Latest values for the map's own event handlers (sayCount: set below, once it exists).
  const latest = useRef({ router, onFail, t, sayCount: () => {} });
  // Set once the person has moved the map: a filter change then leaves the view alone.
  const touched = useRef(false);
  // A press, a key, the wheel or focus in this map: no automatic centring on the visitor after that.
  const handled = useRef(false);
  // This map was built without a kept view (not a rebuild when Home shows again, F9).
  const builtFresh = useRef(false);
  // The view is (still) the automatic one on the visitor's area: a filter change refits around them.
  const autoCentred = useRef(false);
  // Near me ran out of time: its answer, if it still comes, moves the map (unless it was moved by hand since).
  const wantNearMe = useRef(false);
  const nearMeButton = useRef<HTMLButtonElement>(null);
  // The latest selection, theme and dot, and the view the map last showed: when Home comes back after
  // another page (Next keeps it mounted and hidden, and the map is rebuilt then), the new map shows the
  // current selection where it was left, not its first one (F9).
  const now = useRef({ points, dark, me, areaChosen });
  useEffect(() => {
    now.current = { points, dark, me, areaChosen };
  });
  const camera = useRef<{ center: [number, number]; zoom: number } | null>(null);
  // Where our own move (a group opening, a refit, Near me) is going, until it lands: Home left mid-move
  // (an area tapped open while the map still glides) comes back where it was going.
  const going = useRef<{ center: [number, number]; zoom: number } | null>(null);
  const pointsKey = useMemo(() => points.map((p) => p.id).join(","), [points]);
  const meKey = keyOf(me);
  const shown = useRef({ key: initial.points.map((p) => p.id).join(","), dark: initial.dark, me: keyOf(initial.me) });

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let map: MapLibre;
    let mine: Camera | null = null;
    try {
      setWorkerUrl(WORKER_URL);
      const latestNow = now.current;
      shown.current = { key: latestNow.points.map((p) => p.id).join(","), dark: latestNow.dark, me: keyOf(latestNow.me) };
      // The view kept from before, else the visitor's area, else every area, else the world.
      const kept = camera.current;
      builtFresh.current = !kept;
      mine = !kept && latestNow.me && !latestNow.areaChosen ? meCamera(latestNow.me, latestNow.points) : null;
      map = new MapLibre({
        container: el,
        style: styleWith(latestNow.dark, latestNow.points, latestNow.me),
        ...(kept ?? mine ?? (latestNow.points.length ? { bounds: boundsOf(latestNow.points), fitBoundsOptions: FIT } : WORLD)),
        maxZoom: MAX_ZOOM,
        locale: initial.locale,
        // One finger scrolls the page; two move the map (a hint says so).
        cooperativeGestures: true,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        // Full credit line, always visible (OpenFreeMap requires attribution).
        attributionControl: { compact: false },
      });
    } catch {
      latest.current.onFail();
      return;
    }
    mapRef.current = map;
    // Opened on the visitor's area: said once, when it has settled.
    if (mine) {
      autoCentred.current = true;
      map.once("idle", () => latest.current.sayCount());
    }
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    // Bottom right, above the credits: zoom, then Near me.
    map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(new Slot(setNearMeHost), "bottom-right");
    let loaded = false;
    map.once("style.load", () => {
      styleReady.current = true;
      waitingStyle.current?.();
      waitingStyle.current = null;
    });
    map.once("load", () => {
      loaded = true;
    });
    // Before the first full render any error (style, TileJSON, WebGL context)
    // means no usable map; later ones are single tiles and MapLibre retries.
    map.on("error", () => {
      if (!loaded) latest.current.onFail();
    });
    // A gesture or a key (originalEvent), not our own easeTo or fitBounds.
    map.on("movestart", (e) => {
      setLeaves(null);
      setNoBox(false);
      if ("originalEvent" in e && e.originalEvent) {
        touched.current = true;
        wantNearMe.current = false;
      }
    });
    map.on("moveend", (e) => {
      going.current = null;
      const c = map.getCenter();
      camera.current = { center: [c.lng, c.lat], zoom: map.getZoom() };
      if ("originalEvent" in e && e.originalEvent) setMovedByHand(true);
    });
    const featureAt = (e: { features?: MapGeoJSONFeature[] }) => e.features?.[0];
    map.on("click", "cell", (e) => {
      const id = featureAt(e)?.properties?.id;
      if (typeof id === "string") latest.current.router.push(`/item/${id}`);
    });
    map.on("click", "clusters", async (e) => {
      const f = featureAt(e);
      const id = f?.properties?.cluster_id;
      const count = Number(f?.properties?.point_count ?? 0);
      const source = map.getSource("places");
      if (typeof id !== "number" || !(source instanceof GeoJSONSource) || f?.geometry.type !== "Point") return;
      try {
        const zoom = await source.getClusterExpansionZoom(id);
        // Closer shows them apart: go there.
        if (zoom <= MAX_ZOOM && map.getZoom() < MAX_ZOOM - 0.01) {
          const to = { center: f.geometry.coordinates as [number, number], zoom };
          map.easeTo(to);
          going.current = to;
          return;
        }
        // One area (or as close as the map goes): list them.
        const found = await source.getClusterLeaves(id, LEAVES, 0);
        setLeaves({
          x: e.point.x,
          y: e.point.y,
          items: found.map((l) => ({ id: String(l.properties?.id ?? ""), title: String(l.properties?.title ?? "") })).filter((i) => i.id),
          more: Math.max(0, count - found.length),
        });
      } catch {
        // The source changed under the click (a filter): nothing to open.
      }
    });
    for (const layer of ["cell", "clusters"]) {
      map.on("mouseenter", layer, () => {
        map.getCanvas().style.cursor = "pointer";
      });
      map.on("mouseleave", layer, () => {
        map.getCanvas().style.cursor = "";
      });
    }
    return () => {
      // The page is being hidden (or left): the next map opens where this one is, or was going. Only a map
      // that loaded (was seen) leaves a view; one removed at once (React's double run in development, or Home
      // hidden as it opened) leaves the next one to open fresh.
      // Kept aside first: removing a moving map may end its move (moveend).
      const c = map.getCenter();
      const view = going.current ?? { center: [c.lng, c.lat] as [number, number], zoom: map.getZoom() };
      mapRef.current = null;
      styleReady.current = false;
      waitingStyle.current = null;
      map.remove();
      if (loaded) camera.current = view;
      going.current = null;
      // Shown again, it opens where it was: a Near me answer that comes meanwhile doesn't move it.
      wantNearMe.current = false;
    };
  }, [initial]);

  // New points (a filter) or a theme switch: swap the data and colours in place
  // (diff), keeping the view; only the dot moving just gives its source the
  // new point. The view refits to the new areas only if the person hasn't
  // moved the map (around the visitor while the view is still the automatic
  // one on their area), and never moves to show nothing.
  useEffect(() => {
    const map = mapRef.current;
    const was = shown.current;
    if (!map || (was.key === pointsKey && was.dark === dark && was.me === meKey)) return;
    shown.current = { key: pointsKey, dark, me: meKey };
    // Only the dot: its source alone. Before the first style is in, the waiting swap is the whole style (it may
    // also carry new points), so a dot change never replaces it.
    const onlyMe = styleReady.current && was.key === pointsKey && was.dark === dark;
    const swap = () => {
      const dot = onlyMe ? map.getSource("me") : undefined;
      if (dot instanceof GeoJSONSource) dot.setData(meSource(me).data);
      else map.setStyle(styleWith(dark, points, me), { diff: true });
    };
    // Before the first style is in, a diff can't be taken (MapLibre would rebuild it all, and warn).
    if (styleReady.current) swap();
    else waitingStyle.current = swap;
    if (was.key !== pointsKey && points.length && !touched.current) {
      if (autoCentred.current && me && !handled.current) {
        const to = viewOf(map, meCamera(me, points));
        map.easeTo(to);
        going.current = to;
        return;
      }
      const bounds = boundsOf(points);
      map.fitBounds(bounds, FIT);
      const to = map.cameraForBounds(bounds, FIT);
      if (to?.center && to.zoom !== undefined) going.current = { center: LngLat.convert(to.center).toArray(), zoom: to.zoom };
    }
  }, [dark, points, pointsKey, me, meKey]);

  /** "{count} items in this map area", for what is in view now. */
  const sayCount = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const b = map.getBounds();
    const n = points.filter((p) => b.contains([p.lng, p.lat])).length;
    // Bound first: the extractor (i18n:extract) finds t.plural, not a longer path to it.
    const t = latest.current.t;
    setSaid(t.plural(n, "{count} item in this map area", "{count} items in this map area"));
  }, [points]);
  useEffect(() => {
    latest.current = { router, onFail, t, sayCount };
  });

  // A position that arrives after the map opened (Home's ask, a Near me that ran out of time): it moves the map
  // once. Near me's always does, unless the map was moved by hand since; the automatic one only if this map was
  // built fresh, nothing has been done in it, no area is chosen and no list of items is open.
  const meKnown = me !== null;
  useEffect(() => {
    const map = mapRef.current;
    const n = now.current;
    if (!map || !n.me) return;
    const move = (to: View) => {
      map.once("moveend", () => latest.current.sayCount());
      map.easeTo(to);
      going.current = to;
    };
    if (wantNearMe.current) {
      wantNearMe.current = false;
      if (!touched.current) move(nearMeView(n.me));
      return;
    }
    if (autoCentred.current || handled.current || touched.current || !builtFresh.current || n.areaChosen || leaves) return;
    autoCentred.current = true;
    move(viewOf(map, meCamera(n.me, n.points)));
  }, [meKnown]); // eslint-disable-line react-hooks/exhaustive-deps -- once per arrival; the rest is read from refs

  async function nearMe() {
    const map = mapRef.current;
    if (!map) return;
    setLocate("locating");
    setSaid(t("Finding your location…"));
    wantNearMe.current = false;
    try {
      const pos = await readPosition();
      setLocate("idle");
      map.once("moveend", sayCount);
      const to = nearMeView(pos);
      map.easeTo(to);
      going.current = to;
    } catch (e) {
      // Not found in time: the answer may still come, and then moves the map.
      if (e !== "denied") wantNearMe.current = true;
      setLocate(e as PositionError);
      setSaid("");
    }
  }

  function searchArea() {
    const map = mapRef.current;
    if (!map) return;
    const b = map.getBounds();
    // MapLibre doesn't wrap the bounds: a view across the date line runs past ±180 (F18). No box then.
    if (b.getEast() > 180 || b.getWest() < -180) return setNoBox(true);
    const box = snapBbox({ west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth() });
    if (!box) return setNoBox(true); // across the date line: no box
    const sp = new URLSearchParams(window.location.search);
    sp.set("bbox", formatBbox(box));
    sp.set("view", "map");
    setMovedByHand(false);
    router.replace(`${window.location.pathname}?${sp}`, { scroll: false });
  }

  function showAllAreas() {
    const sp = new URLSearchParams(window.location.search);
    sp.delete("bbox");
    setMovedByHand(false);
    router.replace(`${window.location.pathname}?${sp}`, { scroll: false });
  }

  // A position found after all ends a "took too long" or "couldn't find" message.
  const shownLocate: Locate = me && (locate === "timeout" || locate === "unavailable") ? "idle" : locate;
  const help = shownLocate === "denied" && (
    <>
      <p>{t("On iPhone or iPad: open Settings, then Apps, then Safari, then Location, and choose Ask or Allow. Also make sure Location Services (in Privacy & Security) is on for Safari Websites. Then reload this page and try again.")}</p>
      <p>{t("In Chrome: tap the icon next to the web address, open Permissions (or Site settings), and allow Location. Then try again.")}</p>
    </>
  );

  return (
    // MapLibre's own controls in our tokens: its stylesheet paints them white,
    // which in the dark theme is a white box (zoom) and grey-on-grey (credits).
    <div
      className="relative size-full"
      // Anything done in the map (its controls included) stops it centring on the visitor by itself.
      onPointerDownCapture={() => (handled.current = true)}
      onKeyDownCapture={() => (handled.current = true)}
      onFocusCapture={() => (handled.current = true)}
      onWheelCapture={() => (handled.current = true)}
    >
      <div
        ref={container}
        // size-full, not absolute: MapLibre's own stylesheet makes its container position: relative.
        // Its zoom buttons 44px to tap (its own are 29px).
        className="size-full [&_.maplibregl-canvas:focus-visible]:outline-2 [&_.maplibregl-canvas:focus-visible]:-outline-offset-2 [&_.maplibregl-canvas:focus-visible]:outline-ring [&_.maplibregl-ctrl-attrib]:bg-background/90! [&_.maplibregl-ctrl-attrib]:text-foreground! [&_.maplibregl-ctrl-attrib_a]:text-foreground! [&_.maplibregl-ctrl-group]:border [&_.maplibregl-ctrl-group]:border-border [&_.maplibregl-ctrl-group]:bg-card! [&_.maplibregl-ctrl-group]:shadow-xs! [&_.maplibregl-ctrl-group_button]:size-11! dark:[&_.maplibregl-ctrl-icon]:invert"
      />
      {/* Over the map, top centre, in the page's direction: what the map says
          about the selection, and the area search. */}
      <div dir={t.dir} className="pointer-events-none absolute inset-x-2 top-2 flex flex-col items-center gap-2 text-sm">
        {points.length === 0 && (
          <Card role="status" className="pointer-events-auto max-w-full items-center gap-3 px-4 py-3 text-center">
            {filtersOn ? (
              <>
                <p className="font-bold">{t("Nothing matches yet")}</p>
                <Button asChild size="sm" variant="outline">
                  <Link href={clearHref}>{t("Clear filters")}</Link>
                </Button>
              </>
            ) : (
              <p className="font-bold">{t("No items on the map yet.")}</p>
            )}
          </Card>
        )}
        {capped && points.length > 0 && (
          <Card role="status" className="pointer-events-auto max-w-full px-4 py-2 text-center">
            {t.plural(points.length, "Showing the newest {count} item", "Showing the newest {count} items")}
          </Card>
        )}
        {(shownLocate === "denied" || shownLocate === "unavailable" || shownLocate === "timeout") && (
          <Card role="alert" className="pointer-events-auto max-w-full gap-2 px-4 py-3">
            <p className="font-bold">
              {shownLocate === "denied"
                ? t("Location is off for this site, so Near me can't work. You can still move the map yourself.")
                : shownLocate === "timeout"
                  ? t("Finding your location took too long.")
                  : t("Your device couldn't find your location.")}
            </p>
            {help}
            {shownLocate === "timeout" && (
              <Button
                size="sm"
                variant="outline"
                className="self-start"
                // It sits in the alert it clears: focus first goes to Near me, which stays (F22).
                onClick={() => {
                  nearMeButton.current?.focus({ preventScroll: true });
                  void nearMe();
                }}
              >
                {t("Try again")}
              </Button>
            )}
          </Card>
        )}
        {/* What the dot is (the credits take the bottom edge, at any width). */}
        {me && (
          <p className="flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-xs font-medium">
            <span aria-hidden className="size-3 rounded-full bg-foreground ring-2 ring-background" />
            {t("Your location")}
          </p>
        )}
        {noBox && (
          <Card role="status" className="pointer-events-auto max-w-full px-4 py-2 text-center">
            {t("This view crosses the date line, so it can't be searched. Move the map a little and try again.")}
          </Card>
        )}
        {movedByHand ? (
          <Button size="sm" variant="secondary" className="pointer-events-auto shadow-sm" onClick={searchArea}>
            {t("Search this area")}
          </Button>
        ) : (
          areaChosen && (
            <Button size="sm" variant="secondary" className="pointer-events-auto shadow-sm" onClick={showAllAreas}>
              {t("Show all areas")}
            </Button>
          )
        )}
      </div>
      {nearMeHost &&
        canLocate &&
        createPortal(
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label={t("Near me")}
            title={t("Near me")}
            ref={nearMeButton}
            aria-busy={locate === "locating" || undefined}
            onClick={nearMe}
            className="shadow-xs"
          >
            <LocateFixed aria-hidden />
          </Button>,
          nearMeHost,
        )}
      {/* The items of one area, at the spot tapped. */}
      <Popover open={!!leaves} onOpenChange={(open) => !open && setLeaves(null)}>
        <PopoverAnchor asChild>
          <span aria-hidden className="pointer-events-none absolute size-px" style={leaves ? { left: leaves.x, top: leaves.y } : undefined} />
        </PopoverAnchor>
        <PopoverContent dir={t.dir} className="w-64 gap-2">
          <p className="font-bold">{t("Items in this area")}</p>
          <ul className="max-h-60 space-y-1 overflow-y-auto">
            {leaves?.items.map((i) => (
              <li key={i.id}>
                <Link href={`/item/${i.id}`} className="block rounded-md px-2 py-2 underline-offset-4 hover:underline focus-visible:inset-ring-2 focus-visible:inset-ring-ring">
                  <bdi>{i.title}</bdi>
                </Link>
              </li>
            ))}
          </ul>
          {leaves && leaves.more > 0 && <p className="text-muted-foreground">{t.plural(leaves.more, "and {count} more", "and {count} more")}</p>}
        </PopoverContent>
      </Popover>
      {/* Read out: locating, and the count in view after Near me or after opening on the visitor's area. */}
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
  );
}
