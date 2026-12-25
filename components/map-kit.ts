"use client";

import { useSyncExternalStore } from "react";
import type { GeoJSONSourceSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";
import type { MyPosition } from "@/components/my-position";

/*
 * What the site's two MapLibre maps share (the home map, components/area-map.tsx,
 * and the listing form's address step): the worker URL, the theme colours as
 * MapLibre can read them, a ground size drawn to scale at every zoom, and the
 * "Your location" dot.
 */

// MapLibre looks for its worker next to its own script, which a bundle moves;
// this makes the bundler emit the worker file and gives MapLibre its URL.
export const WORKER_URL = new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href;

/** Follows the class="dark" that lib/theme.ts puts on <html>. */
export function useDark() {
  return useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => observer.disconnect();
    },
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

/**
 * Theme tokens as rgba for MapLibre, read when a style is built (first load
 * and every theme switch). A style can't read CSS variables and MapLibre
 * can't parse oklch(), so each token is drawn on a 1x1 canvas and read back.
 * A token that can't be read is undefined: the layers then leave that paint
 * property out, and MapLibre's default applies (never a colour of our own).
 */
export function themeColours() {
  const css = getComputedStyle(document.documentElement);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const read = (token: string): Rgba | undefined => {
    const value = css.getPropertyValue(token).trim();
    if (!ctx || !value) return undefined;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "transparent";
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return a === 0 ? undefined : [r, g, b, a / 255];
  };
  const raw = {
    primary: read("--primary"),
    foreground: read("--foreground"),
    onPrimary: read("--primary-foreground"),
    background: read("--background"),
    card: read("--card"),
    muted: read("--muted"),
    mutedForeground: read("--muted-foreground"),
    border: read("--border"),
    secondary: read("--secondary"),
    accent: read("--accent"),
    /** The theme's one blue (the fourth chart colour): water. */
    water: read("--chart-4"),
  };
  return {
    raw,
    primary: css_(raw.primary),
    /** The text colour: the location dot, so it never reads as one more item area (those are primary). */
    foreground: css_(raw.foreground),
    onPrimary: css_(raw.onPrimary),
    background: css_(raw.background),
    card: css_(raw.card),
  };
}
export type MapColours = ReturnType<typeof themeColours>;

type Rgba = [number, number, number, number];
const css_ = (c: Rgba | undefined) => (c ? `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${c[3]})` : undefined);

/** `a` laid over `b` at `t` (0 to 1): the base map's tints are mixes of two theme tokens, never a colour of our own. */
function mix(a: Rgba | undefined, b: Rgba | undefined, t: number): string | undefined {
  if (!a || !b) return undefined;
  const m = (i: number) => Math.round(a[i] * t + b[i] * (1 - t));
  return `rgba(${m(0)}, ${m(1)}, ${m(2)}, 1)`;
}

/* ---- The base map -----------------------------------------------------------
 * Built from the theme tokens (globals.css) on every style build, so it follows
 * the light and dark palettes: the page background is the land, the theme's
 * green (accent) the parks and woods, its blue (chart-4) the water, its yellow
 * (secondary) the main roads, the card the streets, and the text colours the
 * labels. OpenFreeMap's vector tiles (OpenMapTiles schema), every road class
 * down to footpaths and rail, buildings and house numbers at street zoom.
 */

const TILES = {
  type: "vector",
  url: "https://tiles.openfreemap.org/planet",
  attribution:
    '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>, <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">&copy; OpenMapTiles</a>, <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">&copy; OpenStreetMap contributors</a>',
} as const;
const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
const NAME = ["coalesce", ["get", "name:latin"], ["get", "name_en"], ["get", "name"]];
const LINES = ["match", ["geometry-type"], ["LineString", "MultiLineString"], true, false];
const AREAS = ["match", ["geometry-type"], ["Polygon", "MultiPolygon"], true, false];
const classIn = (...names: string[]) => ["match", ["get", "class"], names, true, false];
/** Width stops [zoom, px, zoom, px, ...], growing exponentially between them. */
const widths = (...stops: number[]) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops];
/** A road's casing: its fill's stops, a little wider (more at street zoom). */
const casing = (...stops: number[]) => widths(...stops.map((v, i) => (i % 2 ? v + (stops[i - 1] >= 14 ? 2 : stops[i - 1] >= 12 ? 1.2 : 0.6) : v)));
/** Tunnels show faintly under the streets above them. */
const TUNNEL_OPACITY = ["case", ["==", ["get", "brunnel"], "tunnel"], 0.45, 1];

type Road = { id: string; classes: string[]; minzoom: number; stops: number[]; fill: string | undefined; edge: string | undefined };

/** The base layers (land, water, roads, labels) in the theme's colours; the caller adds its own on top. */
export function baseStyle(c: MapColours, dark: boolean): StyleSpecification {
  const r = c.raw;
  const land = css_(r.background);
  const green = mix(r.accent, r.background, dark ? 0.16 : 0.22);
  const water = mix(r.water, r.background, dark ? 0.3 : 0.32);
  const waterText = mix(r.water, r.foreground, 0.45);
  const soft = mix(r.secondary, r.background, dark ? 0.06 : 0.12);
  const building = dark ? mix(r.border, r.background, 0.7) : mix(r.border, r.background, 0.55);
  const buildingEdge = dark ? css_(r.border) : mix(r.border, r.mutedForeground, 0.8);
  const street = dark ? mix(r.foreground, r.background, 0.16) : css_(r.card);
  const streetEdge = dark ? mix(r.foreground, r.background, 0.08) : mix(r.border, r.mutedForeground, 0.72);
  const major = dark ? mix(r.secondary, r.background, 0.28) : mix(r.secondary, r.card, 0.32);
  const majorEdge = dark ? mix(r.secondary, r.background, 0.14) : mix(r.secondary, r.mutedForeground, 0.55);
  const motorway = dark ? mix(r.secondary, r.background, 0.42) : mix(r.secondary, r.card, 0.6);
  const motorwayEdge = dark ? mix(r.secondary, r.background, 0.2) : mix(r.secondary, r.mutedForeground, 0.45);
  const trail = mix(r.mutedForeground, r.background, 0.55);
  const label = css_(r.foreground);
  const quiet = css_(r.mutedForeground);
  const halo = land;

  const roads: Road[] = [
    { id: "service", classes: ["service"], minzoom: 13, stops: [13, 0.4, 15, 1.6, 18, 7], fill: street, edge: streetEdge },
    { id: "minor", classes: ["minor"], minzoom: 11, stops: [11, 0.3, 13, 1, 14, 2.5, 18, 13], fill: street, edge: streetEdge },
    { id: "tertiary", classes: ["tertiary", "busway"], minzoom: 9, stops: [9, 0.3, 12, 1.4, 14, 3.5, 18, 15], fill: street, edge: streetEdge },
    { id: "secondary", classes: ["secondary"], minzoom: 7, stops: [7, 0.3, 10, 1, 12, 2, 14, 4.5, 18, 17], fill: major, edge: majorEdge },
    { id: "primary", classes: ["primary", "trunk"], minzoom: 5, stops: [5, 0.4, 10, 1.4, 12, 2.6, 14, 5.5, 18, 19], fill: major, edge: majorEdge },
    { id: "motorway", classes: ["motorway"], minzoom: 4, stops: [4, 0.5, 8, 1.2, 12, 3, 14, 6.5, 18, 22], fill: motorway, edge: motorwayEdge },
  ];
  const roadFilter = (road: Road) => ["all", LINES, classIn(...road.classes)];

  const layers: LayerSpecification[] = [
    { id: "land", type: "background", paint: paint({ "background-color": land }) },
    {
      id: "landcover-green",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "landcover",
      filter: ["all", AREAS, classIn("wood", "grass", "wetland")] as never,
      paint: paint({ "fill-color": green, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 5, 0.5, 12, 1] }),
    },
    {
      id: "landuse-green",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "landuse",
      filter: ["all", AREAS, classIn("cemetery", "pitch", "playground", "garden", "stadium", "zoo", "theme_park")] as never,
      paint: paint({ "fill-color": green }),
    },
    {
      id: "landuse-public",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "landuse",
      minzoom: 11,
      filter: ["all", AREAS, classIn("school", "university", "college", "kindergarten", "hospital", "library")] as never,
      paint: paint({ "fill-color": soft }),
    },
    { id: "park", type: "fill", source: "openmaptiles", "source-layer": "park", filter: AREAS as never, paint: paint({ "fill-color": green }) },
    {
      id: "water",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "water",
      filter: ["all", AREAS, ["!=", ["get", "brunnel"], "tunnel"]] as never,
      paint: paint({ "fill-color": water }),
    },
    {
      id: "waterway",
      type: "line",
      source: "openmaptiles",
      "source-layer": "waterway",
      minzoom: 8,
      filter: ["all", LINES, ["!=", ["get", "brunnel"], "tunnel"]] as never,
      paint: paint({ "line-color": water, "line-width": widths(8, 0.5, 13, 1.5, 18, 6) }),
    },
    {
      id: "aeroway",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "aeroway",
      minzoom: 11,
      filter: AREAS as never,
      paint: paint({ "fill-color": dark ? mix(r.foreground, r.background, 0.1) : css_(r.muted) }),
    },
    {
      id: "building",
      type: "fill",
      source: "openmaptiles",
      "source-layer": "building",
      minzoom: 14,
      paint: paint({ "fill-color": building, "fill-outline-color": buildingEdge, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0.6, 16, 1] }),
    },
    {
      id: "trail",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      minzoom: 13,
      filter: ["all", LINES, classIn("path", "track")] as never,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: paint({ "line-color": trail, "line-width": widths(13, 0.6, 16, 1.2, 18, 2), "line-dasharray": [2, 2] }),
    },
    {
      id: "rail",
      type: "line",
      source: "openmaptiles",
      "source-layer": "transportation",
      minzoom: 10,
      filter: ["all", LINES, classIn("rail", "transit")] as never,
      paint: paint({ "line-color": trail, "line-width": widths(10, 0.5, 14, 1.2, 18, 2.5), "line-opacity": TUNNEL_OPACITY }),
    },
    // Every casing first, then every fill: crossing roads merge instead of cutting each other.
    ...roads.map(
      (road): LayerSpecification => ({
        id: `road-${road.id}-edge`,
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: road.minzoom,
        filter: roadFilter(road) as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: paint({ "line-color": road.edge, "line-width": casing(...road.stops), "line-opacity": TUNNEL_OPACITY }),
      }),
    ),
    ...roads.map(
      (road): LayerSpecification => ({
        id: `road-${road.id}`,
        type: "line",
        source: "openmaptiles",
        "source-layer": "transportation",
        minzoom: road.minzoom,
        filter: roadFilter(road) as never,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: paint({ "line-color": road.fill, "line-width": widths(...road.stops), "line-opacity": TUNNEL_OPACITY }),
      }),
    ),
    {
      id: "boundary-state",
      type: "line",
      source: "openmaptiles",
      "source-layer": "boundary",
      minzoom: 4,
      filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]] as never,
      paint: paint({ "line-color": quiet, "line-dasharray": [2, 2], "line-width": 1, "line-opacity": 0.6 }),
    },
    {
      id: "boundary-country",
      type: "line",
      source: "openmaptiles",
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]] as never,
      layout: { "line-cap": "round", "line-join": "round" },
      paint: paint({ "line-color": quiet, "line-width": ["interpolate", ["linear"], ["zoom"], 2, 1, 10, 2] }),
    },
    {
      id: "water-name",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "water_name",
      minzoom: 3,
      filter: ["!=", ["get", "class"], "ocean"] as never,
      layout: { "text-field": NAME as never, "text-font": ["Noto Sans Italic"], "text-size": 12, "text-max-width": 8 },
      paint: paint({ "text-color": waterText, "text-halo-color": water, "text-halo-width": 1.2 }),
    },
    {
      id: "road-name",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "transportation_name",
      minzoom: 13,
      filter: ["all", LINES, ["!", classIn("path", "track", "rail", "transit", "ferry")]] as never,
      layout: {
        "symbol-placement": "line",
        "text-field": NAME as never,
        "text-font": ["Noto Sans Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 13, 10, 16, 12, 18, 14] as never,
        "text-rotation-alignment": "map",
      },
      paint: paint({ "text-color": label, "text-halo-color": halo, "text-halo-width": 1.5 }),
    },
    {
      id: "housenumber",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "housenumber",
      minzoom: 17,
      layout: { "text-field": ["get", "housenumber"] as never, "text-font": ["Noto Sans Regular"], "text-size": 10 },
      paint: paint({ "text-color": quiet, "text-halo-color": halo, "text-halo-width": 1 }),
    },
    {
      id: "label-neighbourhood",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 12,
      filter: classIn("suburb", "quarter", "neighbourhood") as never,
      layout: { "text-field": NAME as never, "text-font": ["Noto Sans Regular"], "text-size": 12, "text-max-width": 8 },
      paint: paint({ "text-color": quiet, "text-halo-color": halo, "text-halo-width": 1.5 }),
    },
    {
      id: "label-village",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 10,
      filter: classIn("village", "hamlet") as never,
      layout: { "text-field": NAME as never, "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 10, 11, 14, 13] as never, "text-max-width": 8 },
      paint: paint({ "text-color": label, "text-halo-color": halo, "text-halo-width": 1.5 }),
    },
    {
      id: "label-town",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 7,
      filter: classIn("town") as never,
      layout: { "text-field": NAME as never, "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 7, 11, 12, 15] as never, "text-max-width": 8 },
      paint: paint({ "text-color": label, "text-halo-color": halo, "text-halo-width": 1.5 }),
    },
    {
      id: "label-city",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 4,
      filter: classIn("city") as never,
      layout: { "text-field": NAME as never, "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 4, 11, 8, 14, 12, 18] as never, "text-max-width": 8 },
      paint: paint({ "text-color": label, "text-halo-color": halo, "text-halo-width": 1.5 }),
    },
    {
      id: "label-state",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 4,
      maxzoom: 8,
      filter: classIn("state") as never,
      layout: { "text-field": NAME as never, "text-font": ["Noto Sans Regular"], "text-size": 11, "text-max-width": 8, "text-transform": "uppercase", "text-letter-spacing": 0.08 },
      paint: paint({ "text-color": quiet, "text-halo-color": halo, "text-halo-width": 1.5 }),
    },
    {
      id: "label-country",
      type: "symbol",
      source: "openmaptiles",
      "source-layer": "place",
      minzoom: 1,
      maxzoom: 8,
      filter: classIn("country") as never,
      layout: { "text-field": NAME as never, "text-font": ["Noto Sans Bold"], "text-size": ["interpolate", ["linear"], ["zoom"], 1, 10, 5, 16] as never, "text-max-width": 8 },
      paint: paint({ "text-color": label, "text-halo-color": halo, "text-halo-width": 1.5 }),
    },
  ];
  return {
    version: 8,
    name: dark ? "project-arcade-dark" : "project-arcade-light",
    glyphs: GLYPHS,
    sources: { openmaptiles: TILES },
    layers,
  };
}

/**
 * Paint without the properties whose token couldn't be read. Typed loosely for
 * MapLibre's layer types (its expressions are tuples a literal can't keep);
 * MapLibre validates the values when the style loads.
 */
export function paint(p: Record<string, unknown>): never {
  return Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) as never;
}

/**
 * An exact meeting spot (signed-in members, supabase/31): a dot in the primary colour, ringed with the card
 * colour so it stands off the streets. The home map's pins and the item page's spot.
 */
export function spotPaint(c: MapColours) {
  return paint({
    "circle-color": c.primary,
    "circle-stroke-color": c.card ?? c.background,
    "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 8, 2, 16, 3],
    "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 6, 14, 8, 18, 11],
  });
}

/** The ground radius a public cell is drawn with on the maps: one step of latitude (about 1.1 or 5.5 km). */
export const cellMetres = (cell: { step: number }) => cell.step * 111_000;

/** How see-through a filled ground area is (an item's public area, the accuracy of a position), so the map shows through. */
export const AREA_FILL_OPACITY = 0.22;

/** Metres per pixel at zoom 0 on the equator, for MapLibre's 512px tiles. */
const M_PER_PX_Z0 = 40075016.686 / 512;

/** A ground distance (metres) at a latitude as pixels at zoom 0. */
export function metresAtZoom0(metres: number, lat: number) {
  return metres / (M_PER_PX_Z0 * Math.max(0.05, Math.cos((lat * Math.PI) / 180)));
}

/**
 * A circle radius that keeps a ground size at every zoom up to `maxZoom`:
 * `prop` is the feature's radius in pixels at zoom 0 (metresAtZoom0), never
 * under `min` pixels.
 */
export function groundRadius(prop: string, maxZoom: number, min: number) {
  return [
    "interpolate",
    ["exponential", 2],
    ["zoom"],
    ...Array.from({ length: maxZoom + 1 }, (_, z) => [z, ["max", min, ["*", ["get", prop], 2 ** z]]]).flat(),
  ] as never;
}

/** Accuracy above this (metres) is drawn as a circle around the dot. */
const ROUGH_M = 50;

/** The "me" source for a style: the visitor's position, or nothing. */
export function meSource(me: MyPosition | null): GeoJSONSourceSpecification {
  return {
    type: "geojson",
    data: {
      type: "FeatureCollection",
      features: me
        ? [
            {
              type: "Feature",
              geometry: { type: "Point", coordinates: [me.lng, me.lat] },
              properties: { rough: me.accuracy > ROUGH_M, r0: metresAtZoom0(me.accuracy, me.lat) },
            },
          ]
        : [],
    },
  };
}

/**
 * "Your location": a dot in the text colour (dark in light mode, light in
 * dark mode) with a ring of the page background, unlike the item areas and
 * counts (primary), and a faint circle as wide as the accuracy when that is
 * rough. Still: no pulse (nothing here moves by itself).
 */
export function meLayers(c: MapColours, maxZoom: number): LayerSpecification[] {
  return [
    {
      id: "me-accuracy",
      type: "circle",
      source: "me",
      filter: ["==", ["get", "rough"], true],
      paint: paint({
        "circle-color": c.foreground,
        "circle-opacity": AREA_FILL_OPACITY / 2,
        "circle-stroke-color": c.foreground,
        "circle-stroke-width": 1,
        "circle-radius": groundRadius("r0", maxZoom, 0),
      }),
    },
    {
      id: "me-dot",
      type: "circle",
      source: "me",
      paint: paint({
        "circle-color": c.foreground,
        "circle-radius": 7,
        "circle-stroke-color": c.background,
        "circle-stroke-width": 3,
      }),
    },
  ];
}
