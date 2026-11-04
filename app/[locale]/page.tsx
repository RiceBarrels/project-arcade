import { Suspense, type ReactNode } from "react";
import { CircleCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { CatalogueTabs } from "@/components/catalogue/catalogue-tabs";
import { HomeShelves, type HomePlace } from "@/components/catalogue/home-shelves";
import { CatalogueMap } from "@/components/catalogue/map-panel";
import { catalogueHref } from "@/components/catalogue/params";
import { QuickChips } from "@/components/catalogue/quick-chips";
import { CatalogueResults } from "@/components/catalogue/results";
import { ResultsPending } from "@/components/catalogue/results-pending";
import { HomeSearch } from "@/components/catalogue/home-search";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryIcon } from "@/components/category-icon";
import {
  EmptySearchIllustration,
  HeroIllustration,
  StepBorrowIllustration,
  StepBrowseIllustration,
  StepQueueIllustration,
  StepReturnIllustration,
} from "@/components/illustrations";
import { ItemCard } from "@/components/item-card";
import { leadPhotoIndex } from "@/components/item-photo";
import { Link } from "@/i18n/link";
import { msg, msgCtx } from "@/i18n/msg";
import { alternates, getT } from "@/i18n/server";
import { getCommunityCounts, listItems } from "@/lib/data/catalogue";
import { categories, type ItemWithQueue } from "@/lib/domain";
import { SITE_NAME } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: await alternates("/") };
}

const steps = [
  [StepBrowseIllustration, msgCtx("how it works step", "Browse"), msg("Find gear in the catalogue: tools, cameras, camping kit, games, instruments and more. Filter by category and area.")],
  [StepQueueIllustration, msg("Queue it"), msg("Add what you want to your queue. If it's out on loan, you keep your place in line. When it's free, you're next.")],
  [StepBorrowIllustration, msg("Borrow"), msg("The lender approves your request and you agree a handoff time and place. Take it, use it, enjoy it.")],
  [StepReturnIllustration, msg("Return"), msg("Bring it back in the condition you got it. The lender marks it returned and the next person in line is up.")],
] as const;

interface Row {
  key: string;
  title: string;
  icon: ReactNode;
  items: ItemWithQueue[];
  /** "See all": the row's own filter. */
  href?: string;
}

/** A shelf card's width: w-44 (11rem), sm:w-60 (15rem from 40rem up). */
const SHELF_SIZES = "(min-width: 40rem) 15rem, 11rem";

// eBay-style home, and the catalogue: on phones a search band and chips under
// the top bar (the desktop header has the same search and chips), the List /
// Map switch, then rows of items and the introduction (hero, numbers, how it
// works, non-profit). A search, a chip or a city (components/catalogue/
// params.ts) shows the results in place of all that, on the same page;
// clearing it brings the rows back.
// Static and request-time parts: the rows and the introduction come from
// cached public queries (no cookies) and prerender into the static shell,
// refreshed on the cache lifetime. Nothing here is per person: "Near you" is
// picked in the browser (components/catalogue/home-shelves.tsx) from `places`,
// the listings' public areas, and the visitor's position, which never reaches
// the server. Only the results and the map read the URL,
// each behind its own Suspense boundary; the results, when there are any,
// carry [data-home-results], and this page then hides its rows (a :has()
// rule scoped to this page, since Next keeps the previous page hidden in the
// document too). The search, the chips and the switch read the URL in the
// browser (components/catalogue/*).
export default async function Home({ searchParams }: PageProps<"/[locale]">) {
  const [items, counts, t] = await Promise.all([listItems({ limit: 120 }), getCommunityCounts(), getT()]);
  const trust = [
    { value: t.number(counts.items), label: t("items listed") },
    { value: t.number(counts.members), label: t("members") },
    { value: t.money(0), label: t("platform fees") },
  ];
  const candidates: Row[] = [
    {
      key: "ready",
      title: t("Ready to borrow now"),
      icon: <CircleCheck aria-hidden className="size-6" />,
      items: items.filter((i) => i.status === "available" && i.queue_length === 0),
      href: catalogueHref({ ready: true }),
    },
    // listItems is newest first. No "See all": with no filter the page is these rows.
    { key: "new", title: t("Just listed"), icon: <Sparkles aria-hidden className="size-6" />, items: items.slice(0, 12) },
    ...categories.map((c) => ({
      key: c.slug,
      title: t(c.name),
      icon: <CategoryIcon slug={c.slug} className="size-6" />,
      items: items.filter((i) => i.category === c.slug),
      href: catalogueHref({ category: c.slug }),
    })),
  ];
  // No empty rows, and no row that only repeats one above it (with a handful
  // of items, one item would otherwise fill three rows).
  const shown = new Set<string>();
  const rows = candidates.filter((r) => {
    const ids = r.items.map((i) => i.id).join(",");
    if (!ids || shown.has(ids)) return false;
    shown.add(ids);
    return true;
  });
  // Each card once in the page data: the rows send ids, and Near you adds only ids and areas. Cards for the
  // listings in a row, or with a public area (Near you can pick those); listItems is newest first.
  const inRows = new Set(rows.flatMap((r) => r.items.map((i) => i.id)));
  const cards = Object.fromEntries(
    items.filter((i) => inRows.has(i.id) || i.approx).map((i) => [i.id, <ItemCard key={i.id} item={i} sizes={SHELF_SIZES} />]),
  );
  const places: HomePlace[] = items.flatMap((i) => (i.approx ? [{ id: i.id, lat: i.approx.lat, lng: i.approx.lng }] : []));
  // Only the first row is in view on load, so only its lead photo is preloaded (leadPhotoIndex).
  const first = rows[0]?.items ?? [];
  const leadAt = leadPhotoIndex(first);
  const lead = leadAt >= 0 ? { id: first[leadAt].id, card: <ItemCard item={first[leadAt]} preload sizes={SHELF_SIZES} /> } : null;

  return (
    <div className="group/home">
      <h1 className="sr-only">{SITE_NAME}</h1>

      {/* Phones: the search and chips sit right under the top bar, which adds the
          queue button and drops its own bottom border while this is on the page.
          The search docks in the bar once it scrolls under it (home-search.tsx). */}
      <div data-home-top="" className="-mx-4 -mt-6 mb-6 space-y-3 border-b bg-background px-4 pt-1 pb-3 md:hidden">
        <HomeSearch />
        <QuickChips />
      </div>

      <CatalogueTabs
        list={
          <>
            <div data-home-shelves="" className="space-y-10 group-has-[[data-home-results]]/home:hidden">
              {rows.length === 0 ? (
                <section className="flex flex-col items-center gap-4 rounded-lg border border-dashed bg-muted p-6 text-center">
                  <EmptySearchIllustration className="h-auto w-full max-w-64" />
                  <p className="font-semibold">
                    {t.rich("Nothing here yet. Be the first to <link>list something</link>.", {
                      link: (c) => <Link href="/lending/new" className="underline underline-offset-4">{c}</Link>,
                    })}
                  </p>
                </section>
              ) : (
                <HomeShelves
                  rows={rows.map(({ key, title, icon, href, items }) => ({ key, title, icon, href, ids: items.map((i) => i.id) }))}
                  cards={cards}
                  lead={lead}
                  places={places}
                  nearYouTitle={t("Near you")}
                  seeAll={t("See all")}
                />
              )}
              <Intro trust={trust} />
            </div>
            <Suspense fallback={<ResultsPending />}>
              <CatalogueResults searchParams={searchParams} />
            </Suspense>
          </>
        }
        map={
          <Suspense fallback={<p className="font-semibold">{t("Loading…")}</p>}>
            <CatalogueMap searchParams={searchParams} />
          </Suspense>
        }
      />
    </div>
  );
}

/** Below the rows: hero, numbers, how it works, non-profit. */
async function Intro({ trust }: { trust: { value: string; label: string }[] }) {
  const t = await getT();
  return (
    <>
      <Card>
        <CardContent className="grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-5">
            <h2 className="text-4xl leading-tight font-bold sm:text-6xl">{t("Borrow it. Use it. Pass it on.")}</h2>
            <p className="max-w-2xl text-lg">
              {t("A community lending library for gear. Browse what people near you are willing to lend, add it to your queue, and pick it up when it's your turn.")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/lending/new">{t("List your gear")}</Link></Button>
            </div>
            <p className="text-sm text-muted-foreground">{t("Non-profit. No ads. No platform fees.")}</p>
          </div>
          <HeroIllustration className="h-auto w-full" />
        </CardContent>
      </Card>

      <Card aria-labelledby="trust-title" role="region">
        <CardContent>
          <h2 id="trust-title" className="sr-only">{t("Community so far")}</h2>
          <ul className="grid grid-cols-3 gap-4 text-center">
            {trust.map((s) => (
              <li key={s.label}>
                <span className="block text-3xl font-bold">{s.value}</span>
                <span className="text-sm text-muted-foreground">{s.label}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold">{t("How it works")}</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([Art, title, d], i) => (
            <li key={title}>
              <Card className="h-full">
                <CardContent className="space-y-2">
                  <Art className="h-auto w-full" />
                  <h3 className="font-bold">
                    <span className="me-2 text-2xl">{t.number(i + 1)}</span>
                    {t(title)}
                  </h3>
                  <p className="text-sm">{t(d)}</p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
        <p>
          {t.rich("Got something gathering dust? <link>List it</link> and let someone else get some use out of it.", {
            link: (c) => <Link href="/lending/new" className="font-semibold underline underline-offset-4">{c}</Link>,
          })}
        </p>
      </section>

      <Card>
        <CardContent className="space-y-2">
          <h2 className="text-2xl font-bold">{t("Not for profit. Just for lending.")}</h2>
          <p>
            {t("This site is run as a non-profit community project. There are no ads, no platform fees, and no payments through the site. We don't take a cut of anything.")}
          </p>
          <p>
            {t("The point is simple: lots of useful stuff sits unused, and lots of people need it for a weekend. We'd like to connect the two.")}
          </p>
        </CardContent>
      </Card>
    </>
  );
}
