"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Map as MapLibre, setWorkerUrl, type StyleSpecification } from "maplibre-gl";
import { baseStyle, spotPaint, themeColours, useDark, WORKER_URL } from "@/components/map-kit";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";

// The item page's exact meeting spot for a signed-in member (supabase/31;
// components/item-spot-map.tsx loads it): the theme's base map with the spot,
// which stays in the middle. Zoom only (4号 N7, owner 2026-12-20): two glass
// buttons and a pinch, both around the middle; no dragging, no wheel and no
// keys, so a finger or the wheel over the map still scrolls the page (MapLibre
// leaves touch-action at pan-x pan-y with only pinch on).

/** Out to the neighbourhood around the spot. */
const MIN_ZOOM = 11;
/** In to doors and house numbers, as on the home map. */
const MAX_ZOOM = 18;
const START_ZOOM = 16;

function styleWith(dark: boolean, lat: number, lng: number): StyleSpecification {
  const c = themeColours();
  const base = baseStyle(c, dark);
  return {
    ...base,
    sources: {
      ...base.sources,
      spot: { type: "geojson", data: { type: "Feature", geometry: { type: "Point", coordinates: [lng, lat] }, properties: {} } },
    },
    layers: [...base.layers, { id: "spot", type: "circle", source: "spot", paint: spotPaint(c) }],
  };
}

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function SpotMap({ lat, lng, label, onFail }: { lat: number; lng: number; label: string; onFail: () => void }) {
  const t = useT();
  const dark = useDark();
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibre | null>(null);
  const [zoom, setZoom] = useState(START_ZOOM);
  // The zoom it was left at: a map rebuilt when the page shows again (Back keeps the page's state but runs its
  // effects again) opens there, matching the buttons.
  const zoomNow = useRef(START_ZOOM);
  // Where a button press is taking it, until it lands: a quick second press steps on from there.
  const target = useRef<number | null>(null);
  // The first view is drawn: the map fades in over its frame, never pops in.
  const [ready, setReady] = useState(false);
  const [initial] = useState(() => ({
    dark,
    locale: { "Map.Title": t("Map"), "AttributionControl.ToggleAttribution": t("Show map credits") },
  }));
  const latest = useRef({ onFail, dark });
  useEffect(() => {
    latest.current = { onFail, dark };
  });
  const shownDark = useRef(initial.dark);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    let map: MapLibre;
    try {
      setWorkerUrl(WORKER_URL);
      shownDark.current = latest.current.dark;
      map = new MapLibre({
        container: el,
        style: styleWith(latest.current.dark, lat, lng),
        center: [lng, lat],
        zoom: zoomNow.current,
        minZoom: MIN_ZOOM,
        maxZoom: MAX_ZOOM,
        locale: initial.locale,
        dragPan: false,
        scrollZoom: false,
        boxZoom: false,
        doubleClickZoom: false,
        keyboard: false,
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
    // A pinch zooms around the middle, where the spot is; no turning.
    map.touchZoomRotate.enable({ around: "center" });
    map.touchZoomRotate.disableRotation();
    // Nothing to do with the keyboard on the map itself (the buttons are the controls): out of the tab order.
    map.getCanvas().setAttribute("tabindex", "-1");
    let loaded = false;
    map.once("load", () => {
      loaded = true;
    });
    map.on("error", () => {
      if (!loaded) latest.current.onFail();
    });
    map.once("idle", () => setReady(true));
    map.on("zoom", () => {
      zoomNow.current = map.getZoom();
      setZoom(zoomNow.current);
    });
    // A press's ease that another press interrupts ends too (zoomend): the target stays until it is reached, or a
    // pinch takes over.
    map.on("zoomend", (e) => {
      const reached = target.current !== null && Math.abs(map.getZoom() - target.current) < 0.01;
      if (reached || ("originalEvent" in e && e.originalEvent)) target.current = null;
    });
    return () => {
      mapRef.current = null;
      target.current = null;
      setReady(false);
      map.remove();
    };
  }, [initial, lat, lng]);

  // A theme switch: the same map in the other palette.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || shownDark.current === dark) return;
    shownDark.current = dark;
    map.setStyle(styleWith(dark, lat, lng), { diff: true });
  }, [dark, lat, lng]);

  const atMax = zoom >= MAX_ZOOM - 0.01;
  const atMin = zoom <= MIN_ZOOM + 0.01;
  const step = (by: 1 | -1) => {
    const map = mapRef.current;
    if (!map) return;
    const from = target.current ?? Math.round(map.getZoom());
    const to = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, from + by));
    if (to === from && target.current === null && Math.abs(map.getZoom() - to) < 0.01) return;
    target.current = to;
    map.easeTo({ zoom: to, animate: !reduceMotion() });
  };

  return (
    // dir="ltr": MapLibre places its credits with left/right; the map itself has no reading direction.
    <div dir="ltr" role="region" aria-label={label} className="relative size-full">
      <div
        ref={container}
        className={`size-full transition-opacity duration-(--motion-duration-fast) [&_.maplibregl-canvas-container]:cursor-default! [&_.maplibregl-ctrl-attrib]:bg-background/90! [&_.maplibregl-ctrl-attrib]:text-foreground! [&_.maplibregl-ctrl-attrib_a]:text-foreground! ${ready ? "" : "opacity-0"}`}
      />
      {/* Zoom, over the map's top end corner on glass (the credits take the bottom edge). At a limit the button
          stays focusable (aria-disabled), so focus isn't lost; the frame doesn't clip, so focus rings show. */}
      <div className="absolute end-2 top-2 flex flex-col rounded-full shadow-sm glass">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("Zoom in")}
          title={t("Zoom in")}
          aria-disabled={atMax || undefined}
          className="aria-disabled:cursor-default aria-disabled:opacity-50"
          onClick={() => !atMax && step(1)}
        >
          <Plus aria-hidden />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("Zoom out")}
          title={t("Zoom out")}
          aria-disabled={atMin || undefined}
          className="aria-disabled:cursor-default aria-disabled:opacity-50"
          onClick={() => !atMin && step(-1)}
        >
          <Minus aria-hidden />
        </Button>
      </div>
    </div>
  );
}
