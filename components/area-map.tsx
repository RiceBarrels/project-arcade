"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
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
import { AREA_FILL_OPACITY, baseStyle, groundRadius, meLayers, meSource, metresAtZoom0, paint, spotPaint, themeColours, useDark, WORKER_URL, type MapColours } from "@/components/map-kit";
import { useMapMotion } from "@/components/catalogue/map-motion";
import { canAsk, readPosition, useMyPosition, useWatchPosition, type MyPosition, type PositionError } from "@/components/my-position";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { useRouter, useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import type { MapPoint } from "@/lib/data/browse";
import { boxAround, formatBbox, nearestWithin, NEAR_ME_STEP, roundTo, snapBbox, type LatLng } from "@/lib/location";

// The catalogue map on the home page (docs: the location design, section 7),
// over the whole screen (components/catalogue/map-view.tsx, owner 2026-12-20).
// Loaded only when the Map tab opens (components/area-map-loader.tsx), so
// MapLibre, its CSS and the tile host cost nothing on the list view. For a
// signed-in member each item is a pin at its exact meeting spot (`exact`,
// supabase/31), and the map zooms in to street level; for anyone else each
// item is its public area (a cell): a translucent circle about one cell wide,
// growing with the zoom. Items close together are a counted circle. A counted
// circle opens closer; at full zoom (several items in one spot or area) it
// lists them in a popover; an item alone opens its page. Each move reports the
// items in view (`onVisible`: the list beside the map on desktop, which then
// replaces "Search this area").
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
// by lib/location.ts). The base map and the items are both painted from the
// theme tokens (components/map-kit.ts, baseStyle). The page doesn't scroll
// under it, so one finger moves the map. Copy: docs/copy-en.md sections 37.6
// and 42.

/** Areas are about 1 km: closer than this would only show streets around an approximate point. */
const CELL_MAX_ZOOM = 14;
/** Exact spots: street level, with house numbers. */
const SPOT_MAX_ZOOM = 18;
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
const CELL_RADIUS = groundRadius("r0", SPOT_MAX_ZOOM, 14);

function areaLayers(c: MapColours): LayerSpecification[] {
  return [
    {
      id: "cell",
      type: "circle",
      source: "places",
      filter: ["all", ["!", ["has", "point_count"]], ["!=", ["get", "exact"], true]],
      paint: paint({
        "circle-color": c.primary,
        "circle-opacity": AREA_FILL_OPACITY,
        "circle-stroke-color": c.primary,
        "circle-stroke-width": 2,
        "circle-radius": CELL_RADIUS,
      }),
    },
    // An exact spot (map-kit.ts, spotPaint).
    {
      id: "spot",
      type: "circle",
      source: "places",
      filter: ["all", ["!", ["has", "point_count"]], ["==", ["get", "exact"], true]],
      paint: spotPaint(c),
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

/** The theme's base map with this page's items (spots or areas), clustered, and the visitor's dot. */
function styleWith(dark: boolean, points: MapPoint[], me: MyPosition | null, maxZoom: number): StyleSpecification {
  const colours = themeColours();
  const base = baseStyle(colours, dark);
  return {
    ...base,
    layers: [...base.layers, ...areaLayers(colours), ...meLayers(colours, maxZoom)],
    sources: {
      ...base.sources,
      me: meSource(me),
      places: {
        type: "geojson",
        cluster: true,
        clusterRadius: 44,
        // Items in one spot (or area) stay one counted circle at full zoom, which lists them.
        clusterMaxZoom: maxZoom,
        data: {
          type: "FeatureCollection",
          features: points.map((p) => ({
            type: "Feature",
            geometry: { type: "Point", coordinates: [p.lng, p.lat] },
            properties: {
              id: p.id,
              title: p.title,
              exact: p.exact === true,
              r0: metresAtZoom0(p.step * 111_000, p.lat),
            },
          })),
        },
      },
    },
  };
}

/** How the items are drawn: each one's place and whether it is an exact spot or an area. */
const drawKeyOf = (list: MapPoint[]) => list.map((p) => `${p.id}:${p.lat},${p.lng},${p.step},${p.exact ? 1 : 0}`).join("|");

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
/** The items of one spot or area, listed at the point tapped; `draw`: the drawing they were read from. */
type Leaves = { x: number; y: number; items: { id: string; title: string }[]; more: number; draw: string };

export default function AreaMap({
  points,
  capped,
  filtersOn,
  clearHref,
  areaChosen,
  exact,
  live,
  onVisible,
  note,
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
  /** The points are exact meeting spots: pins, and the map zooms in to street level. */
  exact: boolean;
  /** The list beside the map follows the view (desktop): no "Search this area". */
  live: boolean;
  /** The ids of the items in view, newest first, after every move and change. */
  onVisible: (ids: string[]) => void;
  /** A line over the top of the map (map-view.tsx: signing in for exact spots, on phones). */
  note?: React.ReactNode;
  /** WebGL missing, or the tile host unreachable before the first render. */
  onFail: () => void;
}) {
  const maxZoom = exact ? SPOT_MAX_ZOOM : CELL_MAX_ZOOM;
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
  // The first view is drawn (style and first tiles): the map fades in over its placeholder, never pops in.
  const [ready, setReady] = useState(false);
  const [leaves, setLeaves] = useState<Leaves | null>(null);
  // Moved by hand since the last "Search this area" (or since it opened).
  const [movedByHand, setMovedByHand] = useState(false);
  const [said, setSaid] = useState("");
  // Across the date line there is no box to search: say so instead.
  const [noBox, setNoBox] = useState(false);
  // The visitor's dot: shown once their position is known in this tab (Home's ask, Near me, the browser's
  // own yes), kept current while the map is open.
  const me = useMyPosition();
  // On screen (open or sliding); behind the List the map stays alive but does nothing (map-motion.ts).
  const { active } = useMapMotion();
  // The position is watched only while the map is on screen: no location tracking behind the List.
  useWatchPosition(active);
  const activeNow = useRef(active);
  // The map should be built but wasn't (Home shown again with the Map closed): built when the Map opens.
  const needBuild = useRef(false);
  // WebKit dropped the map's WebGL context (a hidden or background canvas): rebuilt behind the placeholder.
  const lost = useRef(false);
  // Bumped to build the map again (a lost context, a build that waited for the Map to open).
  const [generation, setGeneration] = useState(0);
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
  // Latest values for the map's own event handlers (sayCount and report: set below, once they exist).
  const latest = useRef({ router, onFail, t, sayCount: () => {}, report: () => {} });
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
  const now = useRef({ points, dark, me, areaChosen, maxZoom });
  useEffect(() => {
    now.current = { points, dark, me, areaChosen, maxZoom };
  });
  const camera = useRef<{ center: [number, number]; zoom: number } | null>(null);
  // Where our own move (a group opening, a refit, Near me) is going, until it lands: Home left mid-move
  // (an area tapped open while the map still glides) comes back where it was going.
  const going = useRef<{ center: [number, number]; zoom: number } | null>(null);
  // Which items (a refit follows a new selection only) and how each is drawn (any change of place or of exact /
  // area redraws: a block, a spot moved, a session ended elsewhere; never an exact pin left over, 4号 B1).
  const pointsKey = useMemo(() => points.map((p) => p.id).join(","), [points]);
  const drawKey = useMemo(() => drawKeyOf(points), [points]);
  const meKey = keyOf(me);
  const shown = useRef({ key: initial.points.map((p) => p.id).join(","), draw: drawKeyOf(initial.points), dark: initial.dark, me: keyOf(initial.me) });

  useLayoutEffect(() => {
    activeNow.current = active;
  }, [active]);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    // Built only while the Map is open: never behind the List (no tiles until the person opens it).
    if (!activeNow.current) {
      needBuild.current = true;
      return;
    }
    let map: MapLibre;
    let mine: Camera | null = null;
    try {
      setWorkerUrl(WORKER_URL);
      const latestNow = now.current;
      shown.current = { key: latestNow.points.map((p) => p.id).join(","), draw: drawKeyOf(latestNow.points), dark: latestNow.dark, me: keyOf(latestNow.me) };
      // The view kept from before, else the visitor's area, else every area, else the world.
      const kept = camera.current;
      builtFresh.current = !kept;
      mine = !kept && latestNow.me && !latestNow.areaChosen ? meCamera(latestNow.me, latestNow.points) : null;
      map = new MapLibre({
        container: el,
        style: styleWith(latestNow.dark, latestNow.points, latestNow.me, latestNow.maxZoom),
        ...(kept ?? mine ?? (latestNow.points.length ? { bounds: boundsOf(latestNow.points), fitBoundsOptions: FIT } : WORLD)),
        maxZoom: latestNow.maxZoom,
        locale: initial.locale,
        // The map fills the screen and the page under it doesn't scroll: one finger moves it, the wheel zooms.
        cooperativeGestures: false,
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
      latest.current.report();
    });
    map.once("idle", () => setReady(true));
    // A lost WebGL context (WebKit drops them for hidden canvases): the placeholder shows; MapLibre's own restore
    // brings it back, else it is built again (now if the Map is open, else when it opens).
    let rebuild: ReturnType<typeof setTimeout> | undefined;
    map.on("webglcontextlost", () => {
      lost.current = true;
      setReady(false);
      clearTimeout(rebuild);
      // Behind the List: removed now (a restore would redraw and load tiles nobody sees), built when the Map opens.
      if (!activeNow.current) return setGeneration((g) => g + 1);
      rebuild = setTimeout(() => {
        if (lost.current && activeNow.current) setGeneration((g) => g + 1);
      }, 1000);
    });
    map.on("webglcontextrestored", () => {
      lost.current = false;
      clearTimeout(rebuild);
      map.once("idle", () => setReady(true));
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
      latest.current.report();
    });
    // The size changes with the window (and the desktop list's width): what is in view changes too.
    map.on("resize", () => latest.current.report());
    const featureAt = (e: { features?: MapGeoJSONFeature[] }) => e.features?.[0];
    for (const layer of ["cell", "spot"]) {
      map.on("click", layer, (e) => {
        const id = featureAt(e)?.properties?.id;
        if (typeof id === "string") latest.current.router.push(`/item/${id}`);
      });
    }
    map.on("click", "clusters", async (e) => {
      const f = featureAt(e);
      const id = f?.properties?.cluster_id;
      const count = Number(f?.properties?.point_count ?? 0);
      const source = map.getSource("places");
      if (typeof id !== "number" || !(source instanceof GeoJSONSource) || f?.geometry.type !== "Point") return;
      try {
        const zoom = await source.getClusterExpansionZoom(id);
        // Closer shows them apart: go there.
        const top = map.getMaxZoom();
        if (zoom <= top && map.getZoom() < top - 0.01) {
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
          draw: drawKeyOf(now.current.points),
        });
      } catch {
        // The source changed under the click (a filter): nothing to open.
      }
    });
    for (const layer of ["cell", "spot", "clusters"]) {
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
      clearTimeout(rebuild);
      mapRef.current = null;
      styleReady.current = false;
      waitingStyle.current = null;
      map.remove();
      setReady(false);
      lost.current = false;
      if (loaded) camera.current = view;
      going.current = null;
      // Shown again, it opens where it was: a Near me answer that comes meanwhile doesn't move it.
      wantNearMe.current = false;
    };
  }, [initial, generation]);

  // Behind the List: its size is held (a resize or a turned phone would redraw it and load tiles nobody sees).
  // Back on screen: its real size again, and a map that waited, or lost its context, is built now. (The items
  // popover, which is in the page outside the map, shows only while the map is on screen: see below.)
  useEffect(() => {
    const el = container.current;
    if (!active) {
      if (el && mapRef.current) {
        el.style.width = `${el.clientWidth}px`;
        el.style.height = `${el.clientHeight}px`;
      }
      return;
    }
    if (el) {
      el.style.width = "";
      el.style.height = "";
    }
    if (needBuild.current || lost.current) {
      needBuild.current = false;
      lost.current = false;
      setGeneration((g) => g + 1);
      return;
    }
    mapRef.current?.resize();
  }, [active]);

  // New points (a filter) or a theme switch: swap the data and colours in place
  // (diff), keeping the view; only the dot moving just gives its source the
  // new point. The view refits to the new areas only if the person hasn't
  // moved the map (around the visitor while the view is still the automatic
  // one on their area), and never moves to show nothing. Held while the map is behind the List (a new style or a
  // refit can load tiles nobody sees): it runs when the Map opens again.
  useEffect(() => {
    const map = mapRef.current;
    const was = shown.current;
    if (!active || !map || (was.draw === drawKey && was.dark === dark && was.me === meKey)) return;
    shown.current = { key: pointsKey, draw: drawKey, dark, me: meKey };
    // Only the dot: its source alone. Before the first style is in, the waiting swap is the whole style (it may
    // also carry new points), so a dot change never replaces it.
    const onlyMe = styleReady.current && was.draw === drawKey && was.dark === dark;
    const swap = () => {
      const dot = onlyMe ? map.getSource("me") : undefined;
      if (dot instanceof GeoJSONSource) dot.setData(meSource(me).data);
      else map.setStyle(styleWith(dark, points, me, maxZoom), { diff: true });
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
  }, [active, dark, points, pointsKey, drawKey, me, meKey, maxZoom]);

  /** The items in view, newest first (points come newest first), for the list beside the map. */
  const report = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const b = map.getBounds();
    onVisible(points.filter((p) => b.contains([p.lng, p.lat])).map((p) => p.id));
  }, [points, onVisible]);
  // New points (a filter): the list follows at once, also when the view stays where it is. Only the bounds and
  // the points are needed, so not "loaded()" (false while a new style or data is still going in after a filter).
  useEffect(() => {
    if (active) report();
  }, [report, active]);

  // Signing in or out doesn't happen with the map open, but a filter can bring the first exact spots, or none.
  useEffect(() => {
    if (active) mapRef.current?.setMaxZoom(maxZoom);
  }, [maxZoom, active]);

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
    latest.current = { router, onFail, t, sayCount, report };
  });

  // A position that arrives after the map opened (Home's ask, a Near me that ran out of time): it moves the map
  // once. Near me's always does, unless the map was moved by hand since; the automatic one only if this map was
  // built fresh, nothing has been done in it, no area is chosen and no list of items is open.
  const meKnown = me !== null;
  useEffect(() => {
    const map = mapRef.current;
    const n = now.current;
    // Behind the List nothing moves (no tiles for a view nobody sees).
    if (!map || !n.me || !activeNow.current) return;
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
      // Closed meanwhile (the List): the map behind it doesn't move (no tiles while it is hidden).
      if (!activeNow.current || mapRef.current !== map) return setSaid("");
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
    <div className="relative size-full">
    {/* The placeholder under the map until its first view is drawn (as area-map-loader.tsx's), fading out as the
        map fades in: one cross-fade on the fast spring (a short fade under Reduce Motion). */}
    <p
      aria-hidden
      dir={t.dir}
      className={`absolute inset-0 flex items-center justify-center p-6 text-center font-bold transition-opacity duration-(--motion-duration-fast) ${ready ? "opacity-0" : ""}`}
    >
      {t("Loading map...")}
    </p>
    {/* MapLibre's own controls in our tokens: its stylesheet paints them white,
        which in the dark theme is a white box (zoom) and grey-on-grey (credits). */}
    <div
      className={`relative size-full transition-opacity duration-(--motion-duration-fast) ${ready ? "" : "opacity-0"}`}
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
        className="size-full [&_.maplibregl-canvas:focus-visible]:outline-2 [&_.maplibregl-canvas:focus-visible]:-outline-offset-2 [&_.maplibregl-canvas:focus-visible]:outline-ring [&_.maplibregl-ctrl-attrib]:bg-background/90! [&_.maplibregl-ctrl-attrib]:text-foreground! [&_.maplibregl-ctrl-attrib_a]:text-foreground! [&_.maplibregl-ctrl-group_button+button]:border-0! [&_.maplibregl-ctrl-group]:bg-card! [&_.maplibregl-ctrl-group]:shadow-sm! [&_.maplibregl-ctrl-group_button]:size-11! dark:[&_.maplibregl-ctrl-icon]:invert"
      />
      {/* Over the map, top centre, in the page's direction: what the map says
          about the selection, and the area search. */}
      {/* On phones it starts below the List / Map switch, which floats over the top of the map (catalogue-tabs.tsx). */}
      <div dir={t.dir} className="pointer-events-none absolute inset-x-2 top-2 flex flex-col items-center gap-2 text-sm max-md:top-15">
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
        {note && <div className="pointer-events-auto max-w-full">{note}</div>}
        {movedByHand && !live ? (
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
      {/* Only while the map is on screen (it is portaled to the page, outside the hidden map). */}
      {/* Also only for the drawing it was read from: new points (a block, a moved spot) close it. */}
      <Popover open={!!leaves && active && leaves.draw === drawKey} onOpenChange={(open) => !open && setLeaves(null)}>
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
          {leaves && leaves.more > 0 && <p>{t.plural(leaves.more, "and {count} more", "and {count} more")}</p>}
        </PopoverContent>
      </Popover>
      {/* Read out: locating, and the count in view after Near me or after opening on the visitor's area. */}
      <p role="status" className="sr-only">
        {said}
      </p>
    </div>
    </div>
  );
}
