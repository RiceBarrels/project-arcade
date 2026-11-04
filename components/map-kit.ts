"use client";

import { useSyncExternalStore } from "react";
import type { GeoJSONSourceSpecification, LayerSpecification } from "maplibre-gl";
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
  const rgba = (token: string) => {
    const value = css.getPropertyValue(token).trim();
    if (!ctx || !value) return undefined;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "transparent";
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return a === 0 ? undefined : `rgba(${r}, ${g}, ${b}, ${a / 255})`;
  };
  return {
    primary: rgba("--primary"),
    /** The text colour: the location dot, so it never reads as one more item area (those are primary). */
    foreground: rgba("--foreground"),
    onPrimary: rgba("--primary-foreground"),
    background: rgba("--background"),
  };
}
export type MapColours = ReturnType<typeof themeColours>;

/**
 * Paint without the properties whose token couldn't be read. Typed loosely for
 * MapLibre's layer types (its expressions are tuples a literal can't keep);
 * MapLibre validates the values when the style loads.
 */
export function paint(p: Record<string, unknown>): never {
  return Object.fromEntries(Object.entries(p).filter(([, v]) => v !== undefined)) as never;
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
