"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { MapPin } from "lucide-react";
import { Map as MapLibre, NavigationControl, setWorkerUrl, type LayerSpecification, type StyleSpecification } from "maplibre-gl";
import { AREA_FILL_OPACITY, cellMetres, groundRadius, meLayers, meSource, metresAtZoom0, paint, themeColours, useDark, WORKER_URL, type MapColours } from "@/components/map-kit";
import { useMyPosition, type MyPosition } from "@/components/my-position";
import { useT } from "@/i18n/client";
import type { Cell } from "@/lib/location";
import lightStyle from "@/public/map-style-light.json";
import darkStyle from "@/public/map-style-dark.json";

// The listing form's maps, loaded only when shown (MapLibre, its CSS and the
// tiles cost nothing before), with the home map's base style and tiles
// (components/area-map.tsx):
// - choosing the meeting place (components/listing/address-field.tsx): a pin
//   fixed in the middle, and the map moves under it (drag, the zoom buttons,
//   the arrow keys on the focused map). The field reads the middle when the
//   person taps "Use this spot".
// - the overview's preview (./area-preview.tsx): still, no pin, only the area.
// Both shade the public area once it is known (the cell from /api/geocode,
// drawn to scale like the home map's) and show "Your location".

/** Streets and doors: as close as a meeting place needs. */
const MAX_ZOOM = 18;
/** Nothing chosen yet: the world. */
const WORLD = { center: [0, 20] as [number, number], zoom: 1 };
/** How long after the page last scrolled a tap on the map only stops the page (L1). */
const AFTER_SCROLL_MS = 300;
/** A ground radius fits in this share of the map's shorter side. */
const FIT_SHARE = 0.4;

/** Where a map opens: a zoom, or a ground radius (metres) to fit around the point. */
export type MapView = { lat: number; lng: number } & ({ zoom: number } | { metres: number });

export type PickerMapHandle = {
  /** Moves the map (a jump under Reduce Motion). */
  goTo(view: MapView): void;
  /**
   * Ends any motion, so what is under the pin now is what stays: a flight
   * from goTo jumps to where it was going, a drag's glide stops. Returns the
   * middle and the zoom.
   */
  settle(): { lat: number; lng: number; zoom: number } | null;
};

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The zoom at which `metres` around the point fills FIT_SHARE of the element. */
function zoomFor(el: HTMLElement, view: MapView) {
  if ("zoom" in view) return view.zoom;
  const side = Math.max(1, Math.min(el.clientWidth, el.clientHeight)) * FIT_SHARE;
  return Math.min(MAX_ZOOM, Math.max(1, Math.log2(side / metresAtZoom0(Math.max(1, view.metres), view.lat))));
}

function cellLayers(c: MapColours): LayerSpecification[] {
  return [
    {
      id: "cell",
      type: "circle",
      source: "cell",
      paint: paint({
        "circle-color": c.primary,
        // Lighter at street level, where the area covers the whole map: the streets stay readable.
        "circle-opacity": ["interpolate", ["linear"], ["zoom"], 13, AREA_FILL_OPACITY, 16, AREA_FILL_OPACITY / 2],
        "circle-stroke-color": c.primary,
        "circle-stroke-width": 2,
        "circle-radius": groundRadius("r0", MAX_ZOOM, 0),
      }),
    },
  ];
}

function styleWith(dark: boolean, cell: Cell | null, me: MyPosition | null): StyleSpecification {
  const base = (dark ? darkStyle : lightStyle) as unknown as StyleSpecification;
  const colours = themeColours();
  return {
    ...base,
    layers: [...base.layers, ...cellLayers(colours), ...meLayers(colours, MAX_ZOOM)],
    sources: {
      ...base.sources,
      me: meSource(me),
      cell: {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: cell
            ? [
                {
                  type: "Feature",
                  geometry: { type: "Point", coordinates: [cell.lng, cell.lat] },
                  properties: { r0: metresAtZoom0(cellMetres(cell), cell.lat) },
                },
              ]
            : [],
        },
      },
    },
  };
}

const keyOfCell = (c: Cell | null) => (c ? `${c.lat},${c.lng},${c.step}` : "");
const keyOfMe = (me: MyPosition | null) => (me ? `${me.lat},${me.lng},${Math.round(me.accuracy)}` : "");

export default function PickerMap({
  start,
  cell,
  pin = false,
  label,
  onMove,
  onFail,
  handle,
}: {
  /** Where it opens; null: around the area (a still map), else the world. */
  start: MapView | null;
  /** The public area to shade, or null. A still map (no onMove) also moves to it. */
  cell: Cell | null;
  /** The fixed pin in the middle (choosing). */
  pin?: boolean;
  /** The map region's name for screen readers. */
  label: string;
  /** Choosing: after the map stopped moving (also our own goTo); `byHand`: a drag, pinch, wheel or key. Without it the map is still. */
  onMove?: (center: { lat: number; lng: number }, zoom: number, byHand: boolean) => void;
  /** WebGL missing, or the tiles unreachable before the first render. */
  onFail: () => void;
  handle?: Ref<PickerMapHandle>;
}) {
  const t = useT();
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibre | null>(null);
  // The first style has loaded: only then can a new one be diffed in place. Until then the latest change waits.
  const styleReady = useRef(false);
  const waitingStyle = useRef<(() => void) | null>(null);
  const dark = useDark();
  const me = useMyPosition();
  const interactive = !!onMove;
  // MapLibre's own labels in the page language, as on the home map.
  const [initial] = useState(() => ({
    start,
    dark,
    cell,
    me,
    interactive,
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
  const latest = useRef({ onMove, onFail });
  // Where goTo's flight is going, until it lands.
  const flight = useRef<{ center: [number, number]; zoom: number } | null>(null);
  useEffect(() => {
    latest.current = { onMove, onFail };
  });

  useImperativeHandle(
    handle,
    () => ({
      goTo(view) {
        const map = mapRef.current;
        const el = container.current;
        if (!map || !el) return;
        const to = { center: [view.lng, view.lat] as [number, number], zoom: zoomFor(el, view) };
        if (reduceMotion()) return void map.jumpTo(to);
        map.flyTo({ ...to, maxDuration: 2000 });
        flight.current = to;
      },
      settle() {
        const map = mapRef.current;
        if (!map) return null;
        if (map.isMoving()) {
          if (flight.current) map.jumpTo(flight.current);
          else map.stop();
        }
        flight.current = null;
        const c = map.getCenter();
        return { lat: c.lat, lng: c.lng, zoom: map.getZoom() };
      },
    }),
    [],
  );

  // The latest shading, dot and theme, and the view the map last showed: when the page comes back after
  // another (Next keeps it mounted and hidden, and the map is rebuilt then), the new map opens as it was
  // left, not at its first view, so the spot in use stays in use (F8).
  const cellKey = keyOfCell(cell);
  const meKey = keyOfMe(me);
  const now = useRef({ cell, me, dark });
  useEffect(() => {
    now.current = { cell, me, dark };
  });
  const camera = useRef<{ center: [number, number]; zoom: number } | null>(null);
  const shown = useRef({ cell: keyOfCell(initial.cell), me: keyOfMe(initial.me), dark: initial.dark });

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let map: MapLibre;
    let unlisten = () => {};
    try {
      setWorkerUrl(WORKER_URL);
      const at: MapView | null =
        initial.start ?? (initial.cell && !initial.interactive ? { lat: initial.cell.lat, lng: initial.cell.lng, metres: cellMetres(initial.cell) } : null);
      const latestNow = now.current;
      shown.current = { cell: keyOfCell(latestNow.cell), me: keyOfMe(latestNow.me), dark: latestNow.dark };
      const view = camera.current ?? (at ? { center: [at.lng, at.lat] as [number, number], zoom: zoomFor(el, at) } : WORLD);
      map = new MapLibre({
        container: el,
        style: styleWith(latestNow.dark, latestNow.cell, latestNow.me),
        ...view,
        maxZoom: MAX_ZOOM,
        locale: initial.locale,
        interactive: initial.interactive,
        // One finger scrolls the page; two move the map (a hint says so).
        cooperativeGestures: initial.interactive,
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
    if (initial.interactive) {
      map.touchZoomRotate.disableRotation();
      map.keyboard.disableRotation();
      map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");
      // No drag needed (WCAG 2.5.7): a tap brings that place under the pin. A double tap would zoom
      // instead and fight it, so double-tap zoom is off (the zoom buttons and a pinch remain).
      map.doubleClickZoom.disable();
      // A tap that stops the page's glide (iPhone), or comes just after a scroll, is not a tap on a
      // place: it only stops the page, and the spot in use stays in use (L1).
      let scrolledAt = -Infinity;
      let downWhileScrolling = false;
      const onScroll = () => {
        scrolledAt = performance.now();
      };
      const onDown = () => {
        downWhileScrolling = performance.now() - scrolledAt < AFTER_SCROLL_MS;
      };
      const canvas = map.getCanvasContainer();
      // Any scroll on the page (the app's own scroller included): scroll events don't bubble, so caught on the way down.
      document.addEventListener("scroll", onScroll, { capture: true, passive: true });
      canvas.addEventListener("pointerdown", onDown, { capture: true, passive: true });
      unlisten = () => {
        document.removeEventListener("scroll", onScroll, { capture: true });
        canvas.removeEventListener("pointerdown", onDown, { capture: true });
      };
      map.on("click", (e) => {
        if (downWhileScrolling || performance.now() - scrolledAt < AFTER_SCROLL_MS) return;
        const to = { center: e.lngLat, zoom: map.getZoom() };
        // The person's own move (originalEvent): it counts as moved by hand.
        if (reduceMotion()) map.jumpTo(to, { originalEvent: e.originalEvent });
        else map.easeTo(to, { originalEvent: e.originalEvent });
      });
    }
    let loaded = false;
    map.once("style.load", () => {
      styleReady.current = true;
      waitingStyle.current?.();
      waitingStyle.current = null;
    });
    map.once("load", () => {
      loaded = true;
    });
    // Before the first full render any error means no usable map; later ones are single tiles.
    map.on("error", () => {
      if (!loaded) latest.current.onFail();
    });
    const report = (byHand: boolean) => {
      const c = map.getCenter();
      latest.current.onMove?.({ lat: c.lat, lng: c.lng }, map.getZoom(), byHand);
    };
    map.once("load", () => report(false));
    map.on("moveend", (e) => {
      flight.current = null;
      const c = map.getCenter();
      camera.current = { center: [c.lng, c.lat], zoom: map.getZoom() };
      report("originalEvent" in e && !!e.originalEvent);
    });
    return () => {
      unlisten();
      // The page is being hidden (or left): the next map opens where this one is, or where goTo was taking
      // it (the step back to show the area, still under way).
      // Kept aside first: removing a moving map may end its move (moveend).
      const c = map.getCenter();
      const view = flight.current ?? { center: [c.lng, c.lat] as [number, number], zoom: map.getZoom() };
      mapRef.current = null;
      styleReady.current = false;
      waitingStyle.current = null;
      map.remove();
      camera.current = view;
      flight.current = null;
    };
  }, [initial]);

  // The shading, the dot and the theme: swapped in place (diff), keeping the view.
  // A still map follows its area.
  useEffect(() => {
    const map = mapRef.current;
    const was = shown.current;
    if (!map || (was.cell === cellKey && was.me === meKey && was.dark === dark)) return;
    shown.current = { cell: cellKey, me: meKey, dark };
    const swap = () => map.setStyle(styleWith(dark, cell, me), { diff: true });
    // Before the first style is in, a diff can't be taken (MapLibre would rebuild it all, and warn).
    if (styleReady.current) swap();
    else waitingStyle.current = swap;
    if (!initial.interactive && cell && was.cell !== cellKey && container.current) {
      map.jumpTo({ center: [cell.lng, cell.lat], zoom: zoomFor(container.current, { lat: cell.lat, lng: cell.lng, metres: cellMetres(cell) }) });
    }
  }, [dark, cell, cellKey, me, meKey, initial]);

  return (
    // dir="ltr": MapLibre places its controls with left/right; the map itself has no reading direction.
    <div dir="ltr" role="region" aria-label={label} className="relative size-full">
      <div
        ref={container}
        // size-full, not absolute: MapLibre's own stylesheet makes its container position: relative.
        // Its controls in our tokens (its stylesheet paints them white), and 44px to tap (its own are 29px).
        className="size-full [&_.maplibregl-canvas:focus-visible]:outline-2 [&_.maplibregl-canvas:focus-visible]:-outline-offset-2 [&_.maplibregl-canvas:focus-visible]:outline-ring [&_.maplibregl-ctrl-attrib]:bg-background/90! [&_.maplibregl-ctrl-attrib]:text-foreground! [&_.maplibregl-ctrl-attrib_a]:text-foreground! [&_.maplibregl-ctrl-group]:border [&_.maplibregl-ctrl-group]:border-border [&_.maplibregl-ctrl-group]:bg-card! [&_.maplibregl-ctrl-group]:shadow-xs! [&_.maplibregl-ctrl-group_button]:size-11! dark:[&_.maplibregl-ctrl-icon]:invert"
      />
      {/* The pin: its tip on the middle of the map. Drawn over the map, so a drag never moves it. */}
      {pin && (
        <MapPin aria-hidden className="pointer-events-none absolute start-1/2 top-1/2 size-9 -translate-x-1/2 -translate-y-full fill-background text-primary-strong" />
      )}
      {/* What the dot is (the credits take the bottom edge). */}
      {me && (
        <p dir={t.dir} className="pointer-events-none absolute inset-x-2 top-2 flex justify-center">
          <span className="flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-xs font-medium">
            <span aria-hidden className="size-3 rounded-full bg-foreground ring-2 ring-background" />
            {t("Your location")}
          </span>
        </p>
      )}
    </div>
  );
}
