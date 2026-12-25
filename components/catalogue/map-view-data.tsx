import "server-only";
import type { Translator } from "@/i18n/core";
import { mapPoints, type MapPoint } from "@/lib/data/browse";
import { CatalogueMapView } from "./map-view";
import { catalogueHref, searchFilters, type CatalogueParams } from "./params";

export type MapViewProps = {
  points: MapPoint[] | null;
  capped: boolean;
  filtersOn: boolean;
  clearHref: string;
  areaChosen: boolean;
};

/**
 * The Map view's data for these filters: the items of the selection (the same search words, category, Free and
 * Ready as the list; lib/data/browse.ts), the whole selection also after "Search this area" (that narrows the
 * list), so the map can be moved and searched again. Everyone, signed in or not, sees each item as its public
 * area (exact meeting spots come in a later release). No item cards: the desktop list fetches its own
 * (map-cards.tsx). Plain data, for the page (mapViewFor, map-panel.tsx) and for the
 * Map tab's own fetch (app/api/map-view/route.ts).
 */
export async function mapViewProps(p: CatalogueParams, t: Translator): Promise<MapViewProps> {
  // A read that fails shows the map's own error message (the list still works).
  const found = await mapPoints({ ...searchFilters(p, t), free: p.free, ready: p.ready }).catch(() => null);
  const points: MapPoint[] | null = found?.points ?? null;
  return {
    points,
    capped: found?.capped ?? false,
    filtersOn: Boolean(p.category || p.q || p.free || p.ready),
    clearHref: catalogueHref({ view: "map" }),
    areaChosen: Boolean(p.bbox),
  };
}

/** The Map view as the page renders it (map-panel.tsx). */
export async function mapViewFor(p: CatalogueParams, t: Translator) {
  return <CatalogueMapView {...await mapViewProps(p, t)} />;
}
