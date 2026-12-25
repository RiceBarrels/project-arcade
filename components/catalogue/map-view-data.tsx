import "server-only";
import type { Translator } from "@/i18n/core";
import { mapPoints, type MapPoint } from "@/lib/data/browse";
import { getCurrentUserId } from "@/lib/data/session";
import { exactSpots } from "@/lib/data/spots";
import { CatalogueMapView } from "./map-view";
import { catalogueHref, searchFilters, type CatalogueParams } from "./params";

export type MapViewProps = {
  points: MapPoint[] | null;
  capped: boolean;
  filtersOn: boolean;
  clearHref: string;
  areaChosen: boolean;
  exact: boolean;
  signedOut: boolean;
};

/**
 * The Map view's data for these filters: the items of the selection (the same search words, category, Free and
 * Ready as the list; lib/data/browse.ts), the whole selection also after "Search this area" (that narrows the
 * list), so the map can be moved and searched again. A signed-in member sees each item at its exact meeting spot
 * (lib/data/spots.ts, supabase/31: never across a block); anyone else sees its public area. No item cards: the
 * desktop list fetches its own (map-cards.tsx). Plain data, for the page (mapViewFor, map-panel.tsx) and for the
 * Map tab's own fetch (app/api/map-view/route.ts).
 */
export async function mapViewProps(p: CatalogueParams, t: Translator): Promise<MapViewProps> {
  // A read that fails shows the map's own error message (the list still works).
  const [found, userId] = await Promise.all([
    mapPoints({ ...searchFilters(p, t), free: p.free, ready: p.ready }).catch(() => null),
    getCurrentUserId().catch(() => undefined),
  ]);
  const ids = found?.points.map((pt) => pt.id) ?? [];
  const spots = userId ? await exactSpots(ids) : new Map<string, { lat: number; lng: number }>();
  const points: MapPoint[] | null =
    found?.points.map((pt) => {
      const spot = spots.get(pt.id);
      return spot ? { ...pt, lat: spot.lat, lng: spot.lng, exact: true } : pt;
    }) ?? null;
  return {
    points,
    capped: found?.capped ?? false,
    filtersOn: Boolean(p.category || p.q || p.free || p.ready),
    clearHref: catalogueHref({ view: "map" }),
    areaChosen: Boolean(p.bbox),
    exact: spots.size > 0,
    signedOut: userId === null,
  };
}

/** The Map view as the page renders it (map-panel.tsx). */
export async function mapViewFor(p: CatalogueParams, t: Translator) {
  return <CatalogueMapView {...await mapViewProps(p, t)} />;
}
