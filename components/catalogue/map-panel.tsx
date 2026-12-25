import { getT } from "@/i18n/server";
import { MapLoader } from "./map-view";
import { mapViewFor } from "./map-view-data";
import { paramsFromRecord } from "./params";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * The Map tab (owner, 2026-12-20): a map over the whole screen, with the
 * items in view listed beside it on desktop (map-view.tsx). The items of the
 * current selection (the same search words, category, Free and Ready as the
 * list; lib/data/browse.ts), the whole selection also after "Search this area"
 * (that narrows the list), so the map can be moved and searched again.
 * A signed-in member sees each item at its exact meeting spot (lib/data/
 * spots.ts, supabase/31); a visitor who is not signed in sees its public area.
 *
 * Only a request for ?view=map reads any of this (map-view-data.tsx), so a
 * page on the List never carries the points or a member's spots: tapped
 * there, the Map fetches its own (app/api/map-view, through MapLoader). No item
 * cards here: the desktop list fetches its own once it is on screen
 * (map-cards.tsx), so a phone's Map page carries none. The map code and tiles
 * load only once the Map has slid in (area-map-loader.tsx).
 */
export async function CatalogueMap({ searchParams }: { searchParams: SearchParams }) {
  const [sp, t] = await Promise.all([searchParams, getT()]);
  const p = paramsFromRecord(sp);
  return <MapLoader view={p.view === "map" ? await mapViewFor(p, t) : undefined} />;
}
