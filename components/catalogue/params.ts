import { categories, getCategory } from "@/lib/domain";
import { formatBbox, parseBbox, type Bbox } from "@/lib/location";

// The catalogue lives on the home page ("/"): with no filter it shows the
// shelves, and a search (?q), a chip (?category, ?free, ?ready) or a map area
// (?bbox, "Search this area") shows the results there instead
// (components/catalogue/results.tsx); the map shows the same selection
// (map-panel.tsx). ?view=map is the List / Map switch: not a filter, so the
// shelves stay on a plain /?view=map, with the whole catalogue on the map.
// Old /browse links redirect here with their query (next.config.ts); their
// old ?area=<city> is ignored. Used on the server and in the browser, so
// nothing here reads the request.

export type CatalogueView = "list" | "map";

export interface CatalogueParams {
  /** A known category slug (unknown and blocked ones are ignored). */
  category?: string;
  /** The search words, trimmed and capped; "" for none (an empty ?q= is no filter). */
  q: string;
  /** ?bbox=w,s,e,n: the map area chosen with "Search this area", rounded (lib/location.ts snapBbox). */
  bbox: Bbox | null;
  /** Quick filters, the first chips: free to borrow, and ready to borrow (available, nobody in line). */
  free: boolean;
  ready: boolean;
  view: CatalogueView;
}

function read(get: (key: string) => string | null | undefined): CatalogueParams {
  const category = get("category") ?? undefined;
  const free = get("free") === "1";
  return {
    category: category && getCategory(category) ? category : undefined,
    q: (get("q") ?? "").trim().slice(0, 80),
    bbox: parseBbox(get("bbox")),
    free,
    // The chips never set both; a typed ?free=1&ready=1 is Free (the first
    // chip), so the list, its count line and the marked chip agree.
    ready: !free && get("ready") === "1",
    view: get("view") === "map" ? "map" : "list",
  };
}

/** From a page's `searchParams` (the first value of a repeated key). */
export function paramsFromRecord(sp: Record<string, string | string[] | undefined>) {
  return read((k) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  });
}

/** From useSearchParams() or a URL's searchParams. */
export const paramsFromSearch = (sp: Pick<URLSearchParams, "get">) => read((k) => sp.get(k));

/**
 * What the list and the map search for: a search that is exactly a category's
 * name ("camping", in English or in the page language, `translate`) selects
 * that category instead. The page still shows the words as typed (the field,
 * the count line).
 */
export function searchFilters(p: CatalogueParams, translate: (name: string) => string): { category?: string; q: string } {
  if (p.category || !p.q) return { category: p.category, q: p.q };
  const words = p.q.toLowerCase();
  const named = categories.find((c) => [c.name, translate(c.name)].some((n) => n.toLowerCase() === words));
  return named ? { category: named.slug, q: "" } : { category: undefined, q: p.q };
}

/** Results instead of the shelves: anything but the view. */
export const hasFilters = (p: CatalogueParams) => Boolean(p.category || p.q || p.bbox || p.free || p.ready);

/** "/" with these filters, for <Link> (which adds the locale). */
export function catalogueHref(p: Partial<CatalogueParams>) {
  const sp = new URLSearchParams();
  if (p.category) sp.set("category", p.category);
  if (p.free) sp.set("free", "1");
  if (p.ready) sp.set("ready", "1");
  if (p.q) sp.set("q", p.q);
  if (p.bbox) sp.set("bbox", formatBbox(p.bbox));
  if (p.view === "map") sp.set("view", "map");
  const s = sp.toString();
  return s ? `/?${s}` : "/";
}

/**
 * The chips (phone home band, desktop category row). `key`: "" for All, a
 * category slug, or "~free" / "~ready" for a quick filter. Every chip keeps
 * the List or Map view and the map area (the map follows the chips).
 * - All and the categories keep the search words; they drop the quick filters.
 * - Free and Ready to borrow start without the search words or a category,
 *   so their count line stays accurate.
 */
export function chipHref(key: string, current: CatalogueParams | null) {
  const keep = { view: current?.view, bbox: current?.bbox };
  if (key === "~free") return catalogueHref({ free: true, ...keep });
  if (key === "~ready") return catalogueHref({ ready: true, ...keep });
  return catalogueHref({ category: key || undefined, q: current?.q, ...keep });
}

/** The chip to mark: the category, else a quick filter, else All (the shelves, a search or a map area). */
export function activeChip(p: CatalogueParams): string {
  return p.category ?? (p.free ? "~free" : p.ready ? "~ready" : "");
}

/**
 * Page-view path for analytics (components/analytics.tsx): the home page with
 * a filter becomes /<locale>/results/<what>, never with the search words or
 * the map area: the category slug and/or the quick filter, then "search" for
 * words and "area" for a map area. E.g. /en/results/camping/search,
 * /en/results/free, /en/results/area. null: no filter (a plain home page view).
 */
export function resultsPath(locale: string, p: CatalogueParams) {
  if (!hasFilters(p)) return null;
  const parts = [p.category, p.free && "free", p.ready && "ready", p.q && "search", p.bbox && "area"].filter(Boolean);
  return `/${locale}/results/${parts.join("/")}`;
}
