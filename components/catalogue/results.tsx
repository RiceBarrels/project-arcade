import { EmptySearchIllustration } from "@/components/illustrations";
import { ItemCard } from "@/components/item-card";
import { leadPhotoIndex } from "@/components/item-photo";
import { Link } from "@/i18n/link";
import { getT } from "@/i18n/server";
import { listItemsInArea } from "@/lib/data/browse";
import { listItems } from "@/lib/data/catalogue";
import { getCategory, type ItemWithQueue } from "@/lib/domain";
import { hasFilters, paramsFromRecord, searchFilters } from "./params";
import { ResultsHeading } from "./results-heading";
import { SortableGrid } from "./sortable-grid";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** The newest matches listed without a map area (listItems' own default). At this many the list may be cut off. */
const LIST_LIMIT = 60;

/**
 * The List tab's results on the home page: nothing while no filter is set (the
 * shelves show), else the count line (the section's heading, read out when it
 * changes: results-heading.tsx) and the cards. [data-home-results] tells the
 * page to hide its shelves (app/[locale]/page.tsx). With a map area ("Search
 * this area", ?bbox) the list is every item whose public area is in it, with
 * the same search words and filters (lib/data/browse.ts). The cards can be
 * sorted Newest or Nearest in the browser (./sortable-grid.tsx).
 */
export async function CatalogueResults({ searchParams }: { searchParams: SearchParams }) {
  const [sp, t] = await Promise.all([searchParams, getT()]);
  const p = paramsFromRecord(sp);
  if (!hasFilters(p)) return null;
  const { category, q, free, ready, bbox } = p;
  // Title/description/area match in the database; a category's name selects it (the map does the same).
  const search = searchFilters(p, t);
  let list: ItemWithQueue[];
  let areaTotal = 0;
  if (bbox) {
    const found = await listItemsInArea({ ...search, free, ready, bbox });
    list = found.items;
    areaTotal = found.total;
  } else {
    list = await listItems({ ...search, free, ready, limit: LIST_LIMIT });
  }
  const categoryName = category ? t(getCategory(category)?.name ?? "") : "";
  const n = list.length;
  // The one card photo in view on load, preloaded (item-photo.tsx).
  const lead = leadPhotoIndex(list);
  const heading: string = bbox
    ? t.plural(areaTotal, "{count} item in this map area", "{count} items in this map area")
    : q && category
      ? t.plural(n, "{count} item matching “{q}” in {category}", "{count} items matching “{q}” in {category}", { q, category: categoryName })
      : q
        ? t.plural(n, "{count} item matching “{q}”", "{count} items matching “{q}”", { q })
        : category
          ? t.plural(n, "{count} item in {category}", "{count} items in {category}", { category: categoryName })
          : free
            ? t.plural(n, "{count} free item", "{count} free items")
            : t.plural(n, "{count} item ready to borrow", "{count} items ready to borrow");
  const listLink = (c: React.ReactNode) => <Link href="/lending/new" className="underline underline-offset-4">{c}</Link>;

  return (
    <section data-home-results="" aria-labelledby="results-count" className="space-y-6 text-base">
      <ResultsHeading text={heading} />
      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed bg-muted p-6 text-center">
          <EmptySearchIllustration className="h-auto w-full max-w-64" />
          <p className="font-semibold">
            {q
              ? t.rich("Nothing matches that yet. Try another word, or <link>list something</link>.", { link: listLink })
              : t.rich("Nothing here yet. Be the first to <link>list something</link>.", { link: listLink })}
          </p>
        </div>
      ) : (
        <SortableGrid
          cutOff={!bbox && n >= LIST_LIMIT}
          cards={list.map((item, i) => ({
            id: item.id,
            approx: item.approx && { lat: item.approx.lat, lng: item.approx.lng },
            card: <ItemCard item={item} preload={i === lead} />,
          }))}
        />
      )}
    </section>
  );
}
