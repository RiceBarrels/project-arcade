"use client";

import { createContext, useContext } from "react";

// What the List / Map switch (catalogue-tabs.tsx) tells the map inside the Map panel, and the event the phone
// search listens to (home-search.tsx). Its own module, so the map and the switch don't import each other.

/** Sent on window when the switch's view changes (home-search.tsx docks or comes back). */
export const VIEW_EVENT = "catalogue-view";

/**
 * `settled`: the Map panel has finished sliding in (or never slid: opened by the URL). The map is first built only
 * then, so MapLibre's start-up never competes with the slide (components/area-map-loader.tsx).
 * `active`: the Map panel is on screen (open, or sliding). Once built, the map stays alive behind the List (owner,
 * 2026-12-21) but does nothing while not active: no moves, no tiles, no cards, no location watch.
 */
export const MapMotionContext = createContext<{ settled: boolean; active: boolean }>({ settled: true, active: true });

export const useMapMotion = () => useContext(MapMotionContext);
