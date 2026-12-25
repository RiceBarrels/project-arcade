"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AreaMapLoader } from "@/components/area-map-loader";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale, useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import type { MapPoint } from "@/lib/data/browse";
import { loadMapCards } from "./map-cards";
import { useMapMotion } from "./map-motion";

// Home's Map tab over the whole screen (owner, 2026-12-20): on phones the map
// fills the space between the top bar and the tab bar; from md up it fills
// the window under the header, with the items in view listed beside it, live
// as the map moves (owner's tab answer). The full-screen layer, its slide and
// the List / Map switch floating over it are catalogue-tabs.tsx's; the page
// under it doesn't scroll (globals.css, Home's full-screen map). The map
// itself: components/area-map.tsx.
//
// The data: a page opened with ?view=map brings it (map-panel.tsx); a tap on
// Map fetches it then (MapLoader, app/api/map-view), so the slide starts at once.
// Until it is in, the layer shows the same frame with the map's placeholder.
//
// Keyboard: the list comes first, then a link past the map's many stops, the
// map, and where that link lands.
//
// The list's cards come after the map, and only while the list is on screen
// (map-cards.tsx, a read-only Server Action): the newest items in view first,
// a batch at a time, kept as the map moves. A phone's Map page fetches none.

const DESKTOP = "(width >= 48rem)";
/** Cards for at most this many items in view (newest first); the rest are listed by title. */
const MAP_CARDS_LIMIT = 200;
/** Ids per request (map-cards.tsx takes at most as many). */
const CARDS_BATCH = 24;
/** Wait for the map to rest this long before asking for cards. */
const CARDS_DELAY_MS = 250;
/** No cards asked for this long after a click on a link or a pin (a navigation may be starting). */
const NAV_QUIET_MS = 2000;

function subscribeDesktop(onChange: () => void) {
  const m = window.matchMedia(DESKTOP);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
}
/** md and up: the list beside the map is on screen (no "Search this area" there: the list already follows the map). */
const useDesktop = () => useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP).matches, () => false);

/** What fills the layer: the desktop column beside the map (`list`), and the map. */
function Frame({ children, list }: { children: ReactNode; list?: ReactNode }) {
  return (
    <div className="flex size-full">
      {list}
      <div className="relative min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** The desktop column's shell, as it is before the map has shown its first view. */
const ASIDE = "flex w-88 shrink-0 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pt-19 pb-6 lg:w-104 xl:w-120";

/**
 * The layer before the map's data is in: the same frame as the map's (the desktop column with its heading, the
 * map's own placeholder), so nothing jumps when the data arrives.
 */
export function MapPlaceholder() {
  const t = useT();
  const desktop = useDesktop();
  return (
    <Frame
      list={
        desktop && (
          <div className={ASIDE}>
            <p aria-hidden className="font-bold">
              {t("Items in this map area")}
            </p>
          </div>
        )
      }
    >
      <p role="status" dir={t.dir} className="flex size-full items-center justify-center bg-muted p-6 text-center font-bold">
        {t("Loading map...")}
      </p>
    </Frame>
  );
}

/**
 * The Map panel's content. `view`: the map as the server made it (a page opened or filtered with ?view=map).
 * Every other time the Map opens (the first tap, and each reopening: filters, a moved spot or a new block may
 * have changed meanwhile), its data for the URL as it is then is fetched in the background (app/api/map-view,
 * a Route Handler: a fetch never holds up a navigation the way a Server Action would) and the view is swapped in
 * place: the map already there stays on screen and takes the new points, never a blank. The fetch starts only
 * once the URL says ?view=map (the switch's own URL change has reached the router), is asked again if the page
 * was hidden before it answered, and is dropped if the URL has moved on meanwhile (a filter brings its own view).
 * A failed fetch asks the page again (router.refresh: the URL says ?view=map, so the server brings `view`). The
 * placeholder shows only before the first view. The view always sits in the same place, so the same map is
 * updated rather than built again.
 */
export function MapLoader({ view }: { view?: ReactNode }) {
  const locale = useLocale();
  const router = useRouter();
  const { active } = useMapMotion();
  const urlSaysMap = useSearchParams().get("view") === "map";
  const [current, setCurrent] = useState<ReactNode>(view ?? null);
  // A new server view (a page load or a filter with the Map open) replaces what is shown.
  const [lastView, setLastView] = useState(view);
  if (view && view !== lastView) {
    setLastView(view);
    setCurrent(view);
  }
  // The server's view is fresh for the opening it came with; after a close, the next opening fetches.
  const serverFresh = useRef(Boolean(view));
  useEffect(() => {
    if (view) serverFresh.current = true;
  }, [view]);
  // This opening still needs its fetch (set when the Map opens; set again if a fetch was cut off unanswered).
  const pending = useRef(false);
  const wasActive = useRef(false);
  useEffect(() => {
    const opening = active && !wasActive.current;
    wasActive.current = active;
    if (!active) {
      serverFresh.current = false;
      pending.current = false;
      return;
    }
    if (opening) {
      if (serverFresh.current) serverFresh.current = false;
      else pending.current = true;
    }
    if (!pending.current || !urlSaysMap) return;
    pending.current = false;
    const asked = window.location.search;
    const query = new URLSearchParams(asked);
    query.set("hl", locale);
    const stop = new AbortController();
    let answered = false;
    fetch(`/api/map-view?${query}`, { signal: stop.signal, credentials: "same-origin" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then(
        (body: { ok?: boolean; props?: React.ComponentProps<typeof CatalogueMapView> }) => {
          answered = true;
          // The URL moved on meanwhile (a filter, Home): what it shows comes with it.
          if (window.location.search !== asked) return;
          if (body?.ok && body.props) setCurrent(<CatalogueMapView {...body.props} />);
          else router.refresh();
        },
        () => {
          if (stop.signal.aborted) return;
          answered = true;
          router.refresh();
        },
      );
    return () => {
      if (answered) return;
      stop.abort();
      pending.current = true;
    };
  }, [active, urlSaysMap, locale, router]);
  return current ?? <MapPlaceholder />;
}

export function CatalogueMapView({
  points,
  capped,
  filtersOn,
  clearHref,
  areaChosen,
  exact,
  signedOut,
}: {
  /** null: they couldn't be read (the map's error message). */
  points: MapPoint[] | null;
  capped: boolean;
  filtersOn: boolean;
  clearHref: string;
  areaChosen: boolean;
  /** The points are exact meeting spots (a signed-in member, supabase/31 applied). */
  exact: boolean;
  /** Not signed in: a line says exact spots come with signing in. */
  signedOut: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const desktop = useDesktop();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  // The ids in view, newest first; null until the map has shown its first view.
  const [visible, setVisible] = useState<string[] | null>(null);
  const onVisible = useCallback((ids: string[]) => {
    setVisible((cur) => (cur && cur.length === ids.length && cur.every((id, i) => id === ids[i]) ? cur : ids));
  }, []);
  const titles = new Map((points ?? []).map((p) => [p.id, p.title]));
  // Only ids this selection has a title for (a list that lags a filter change by a frame shows nothing empty).
  const shown = visible?.filter((id) => titles.get(id)) ?? null;

  // The cards fetched so far (server-made, map-cards.tsx); the ids that came back without one (hidden or gone
  // since: listed by title); the ids whose fetch failed (asked again after the map moves). One batch at a time:
  // Next runs a page's Server Actions one after another, so queued batches would hold up the person's next real
  // action. The next batch is taken from what is in view when the last one is back, so ids scrolled away are
  // never asked for.
  const [cards, setCards] = useState<Record<string, ReactNode>>({});
  const [noCard, setNoCard] = useState<ReadonlySet<string>>(() => new Set());
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const [asking, setAsking] = useState(false);
  // Only while the map is on screen: behind the List nothing is fetched.
  const { active } = useMapMotion();
  const carded = shown?.slice(0, MAP_CARDS_LIMIT);
  const missing = desktop && active && carded ? carded.filter((id) => !(id in cards) && !noCard.has(id) && !failed.has(id)) : [];
  const batchKey = asking ? "" : missing.slice(0, CARDS_BATCH).join(",");
  // Not right after a click on a link or a pin (about 2 s): a Server Action under way makes a navigation wait
  // for it before the next page shows (4号 F2).
  const quietUntil = useRef(0);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el?.closest("a[href], .maplibregl-canvas")) quietUntil.current = performance.now() + NAV_QUIET_MS;
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  useEffect(() => {
    if (!batchKey) return;
    const ids = batchKey.split(",");
    let timer = setTimeout(function go() {
      const wait = quietUntil.current - performance.now();
      if (wait > 0) {
        timer = setTimeout(go, wait);
        return;
      }
      setAsking(true);
      loadMapCards(locale, ids)
        .then(
          (res) => {
            if (!res.ok) return setFailed((cur) => new Set([...cur, ...ids]));
            setCards((cur) => ({ ...cur, ...res.cards }));
            const without = ids.filter((id) => !(id in res.cards));
            if (without.length) setNoCard((cur) => new Set([...cur, ...without]));
          },
          () => setFailed((cur) => new Set([...cur, ...ids])),
        )
        .finally(() => setAsking(false));
    }, CARDS_DELAY_MS);
    return () => clearTimeout(timer);
  }, [batchKey, locale]);
  // A move gives failed ids another try.
  const lastVisible = useRef(visible);
  useEffect(() => {
    if (lastVisible.current === visible) return;
    lastVisible.current = visible;
    setFailed((cur) => (cur.size ? new Set() : cur));
  }, [visible]);
  const loading = desktop && (missing.length > 0 || asking);

  const signIn = signedOut && (
    <p className="text-sm">
      {t.rich("<link>Sign in</link> to see each item's exact meeting spot. Until then, each item shows as an approximate area.", {
        link: (c) => (
          <Link href={`/login?next=${encodeURIComponent(`${pathname}${search ? `?${search}` : ""}`)}`} className="font-medium underline underline-offset-4">
            {c}
          </Link>
        ),
      })}
    </p>
  );

  // Desktop only: a phone builds none of it.
  const list = desktop && (
    <aside aria-labelledby="map-list-title" className={ASIDE}>
      <h2 id="map-list-title" className="font-bold">
        {shown === null ? t("Items in this map area") : t.plural(shown.length, "{count} item in this map area", "{count} items in this map area")}
      </h2>
      {signIn}
      {shown !== null && shown.length === 0 && (points?.length ?? 0) > 0 && (
        <p className="text-sm">{t("Nothing in this part of the map. Move the map or zoom out.")}</p>
      )}
      {shown !== null && shown.length > 0 && (
        <ul aria-busy={loading || undefined} className="grid grid-cols-2 gap-x-3 gap-y-5">
          {shown.map((id, n) => (
            <li key={id} className="min-w-0">
              {cards[id] ??
                (n < MAP_CARDS_LIMIT && !noCard.has(id) ? (
                  <div className="space-y-2">
                    <Skeleton aria-hidden className="aspect-[4/3] w-full rounded-xl" />
                    <Skeleton aria-hidden className="h-4 w-3/4" />
                    {/* Its card is on the way: its title meanwhile, for screen readers. */}
                    <span className="sr-only">
                      <bdi>{titles.get(id)}</bdi>
                    </span>
                  </div>
                ) : (
                  <Link href={`/item/${id}`} className="block rounded-md py-1 font-medium underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                    <bdi>{titles.get(id)}</bdi>
                  </Link>
                ))}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );

  return (
    <Frame list={list}>
      <a
        href="#after-map"
        className="sr-only rounded-full bg-background px-4 py-2 font-medium focus-visible:not-sr-only focus-visible:absolute focus-visible:start-2 focus-visible:top-2 focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {t("Skip the map")}
      </a>
      <AreaMapLoader
        points={points}
        capped={capped}
        filtersOn={filtersOn}
        clearHref={clearHref}
        areaChosen={areaChosen}
        exact={exact}
        live={desktop}
        onVisible={onVisible}
        note={signIn && <div className="max-w-full rounded-lg px-3 py-2 text-center text-foreground shadow-sm glass md:hidden">{signIn}</div>}
      />
      {/* Where the skip link lands, right after the map, named so a screen reader says where it is
          (the map itself carries the credits). */}
      <span id="after-map" tabIndex={-1} className="sr-only">
        {t("End of map")}
      </span>
    </Frame>
  );
}
