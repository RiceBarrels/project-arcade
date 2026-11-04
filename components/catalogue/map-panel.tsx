import { AreaMapLoader } from "@/components/area-map-loader";
import { getT } from "@/i18n/server";
import { mapPoints } from "@/lib/data/browse";
import { catalogueHref, paramsFromRecord, searchFilters } from "./params";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * The Map tab: the items of the current selection (the same search words,
 * category, Free and Ready as the list; lib/data/browse.ts), each as its
 * public area, never an exact point. The whole selection, also after "Search
 * this area" (that narrows the list), so the map can be moved and searched
 * again. Rendered only while the tab is open, so the map code and tiles never
 * load for the list (area-map-loader.tsx).
 */
export async function CatalogueMap({ searchParams }: { searchParams: SearchParams }) {
  const [sp, t] = await Promise.all([searchParams, getT()]);
  const p = paramsFromRecord(sp);
  // A read that fails shows the map's own error message (the list still works).
  const found = await mapPoints({ ...searchFilters(p, t), free: p.free, ready: p.ready }).catch(() => null);
  return (
    <div className="space-y-2 text-base">
      <p>{t("Areas are approximate (about 1.5 km). The List tab shows the same items.")}</p>
      {/* Keyboard: past the map's many stops to what follows it (nav-effects.tsx moves focus there). */}
      <a
        href="#after-map"
        className="sr-only rounded-full bg-background px-4 py-2 font-medium focus-visible:not-sr-only focus-visible:inline-block focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {t("Skip the map")}
      </a>
      <AreaMapLoader
        points={found?.points ?? null}
        capped={found?.capped ?? false}
        filtersOn={Boolean(p.category || p.q || p.free || p.ready)}
        clearHref={catalogueHref({ view: "map" })}
        areaChosen={Boolean(p.bbox)}
      />
      {/* Where the skip link lands, right after the map, named so a screen reader says where it is
          (the map itself carries the credits). */}
      <span id="after-map" tabIndex={-1} className="sr-only">
        {t("End of map")}
      </span>
    </div>
  );
}
