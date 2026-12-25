"use client";

import { createContext, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ListIcon, MapIcon } from "lucide-react";
import { askOnOpen } from "@/components/my-position";
import { SEGMENTED_TAB, SEGMENTED_TRACK, SegmentedThumb } from "@/components/segmented";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n/client";
import { MapMotionContext, VIEW_EVENT } from "./map-motion";
import { paramsFromSearch, type CatalogueView } from "./params";

// The home page's List / Map switch, always at the top: List is the shelves
// or the results, Map the same selection as areas on a map (map-panel.tsx).
//
// The tab is in the URL (?view=map) for sharing and reloads, but it is not a
// history step: switching replaces the entry (history.replaceState, which Next
// keeps in sync with useSearchParams), so Back and Forward leave the page as
// before and never replay a switch. No server round trip on a tap: the Map
// panel fetches its own data when it opens (map-view.tsx, MapLoader). The
// List panel holds the shelves, which stay in the prerendered page (no URL is
// known there), so the switch starts on List and UrlSync moves it to the URL's
// tab once the page runs, without motion.
//
// Switching slides the two views sideways as a pair (owner, 2026-12-21), in
// the switch's order: to the Map, the List leaves toward the start edge as the
// full-screen Map comes in from the end edge; back, the reverse (mirrored in
// RTL). Both views are kept on the page while they move (data-present), and
// the one that left is hidden once the move has settled, laid out but unseen
// (visibility, so nothing resizes): the List, and the Map once it has been
// opened (owner, 2026-12-21: the map keeps running behind the List and comes
// back as it was; it does nothing meanwhile, map-motion.ts). Before the first
// open the Map panel has no content at all, so no map code, tile or data loads
// until the person opens it. CSS transitions on transform (globals.css, Home's
// full-screen map), only while sliding, so a tap mid-way turns them around
// from where they are. The same slide plays when a link on the page brings the
// other view (Home or the logo while the Map is open); a page load, Back or
// Forward, and Home shown again after another page show the view as it is
// (Home or the logo from another page: the List, with no map built). The bars and the switch don't slide: the switch
// glides to its place over the map (and back) on the same spring, its thumb
// slides, and the phone search docks into the top bar at the same moment
// (home-search.tsx). The map is built only once the Map has settled
// (map-motion.ts). Reduce Motion: a short cross-fade, nothing moves.
//
// The List panel stays mounted while the Map is open (unseen), so the
// shelves keep their scroll positions and photos. The Map panel's content
// mounts the first time the Map opens (that is when the map code, styles and
// tiles first load) and then stays, doing nothing behind the List.
//
// The visitor's position: Home asks for it once it has loaded (askOnOpen,
// components/my-position.ts), silent whatever the answer; with it the Map tab
// opens on their area, Near you shows and new results open on Nearest.
//
// Screen readers: the results' count line is read out through one status
// line that is always on the page (useResultsStatus, results-heading.tsx),
// since a live region that arrives with its text isn't reliably read. When a
// link in the Map tab opens the List, the link that had focus goes away with
// the Map panel: focus moves to the results heading, which is then read out
// as the focused heading (so the status line stays quiet).

interface UrlState {
  view: CatalogueView;
}

const StatusContext = createContext<(text: string) => void>(() => {});

/** Puts a line in the page's status region (read out by screen readers); "" clears it. */
export const useResultsStatus = () => useContext(StatusContext);

export function CatalogueTabs({
  list,
  map,
}: {
  list: React.ReactNode;
  map: React.ReactNode;
}) {
  const t = useT();
  const [url, setUrl] = useState<UrlState>({ view: "list" });
  const [status, setStatus] = useState("");
  // Someone has used the switch (its thumb then slides; see select()).
  const [moved, setMoved] = useState(false);
  const value = url.view;
  const listRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const listTabRef = useRef<HTMLButtonElement>(null);
  const switchRef = useRef<HTMLDivElement>(null);
  const shown = useRef(value);
  // A switch by a tap is moving the views (both on the page until it settles); a view from the URL just shows.
  const [sliding, setSliding] = useState(false);
  // The view the switch last came to rest on (a settled slide, or the URL's view): the Map built there stays
  // while it slides out, and a tap back mid-way finds it still there.
  const [rest, setRest] = useState<CatalogueView>("list");
  // Where the switch was on screen when it was tapped (it then glides from there to its new place).
  const switchFrom = useRef<DOMRect | null>(null);
  const listPresent = value === "list" || sliding;
  const mapPresent = value === "map" || sliding;
  // The Map has been opened on this page (a tap, or the URL): from then on its content stays.
  const [mapOpened, setMapOpened] = useState(false);

  // The view the last tap chose: its own URL change (replaceState below) is not a view at rest.
  const tapped = useRef<CatalogueView | null>(null);
  // The view on screen, for the URL callback (it is stable, so it reads this instead of render values).
  const viewNow = useRef(value);
  useLayoutEffect(() => {
    viewNow.current = value;
  }, [value]);
  // The first URL sync (the page's own view, shown as it is) and Back / Forward (the same) are not slides.
  const synced = useRef(false);
  // Home is being shown again after another page (the cleanup below): its URL's view shows as it is.
  const revealed = useRef(false);
  const traversedAt = useRef(-Infinity);
  useEffect(() => {
    const onPop = () => {
      traversedAt.current = performance.now();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const onUrl = useCallback((next: UrlState) => {
    const first = !synced.current;
    synced.current = true;
    if (next.view === "map") setMapOpened(true);
    // Shown again after another page: no slide, whatever the view (Back to ?view=map: the Map as it was; Home or
    // the logo from elsewhere: the List, already there).
    if (revealed.current) {
      revealed.current = false;
      tapped.current = null;
      setRest(next.view);
      setUrl((cur) => (cur.view === next.view ? cur : next));
      return;
    }
    // A tap: select() has done the rest.
    if (tapped.current === next.view) {
      tapped.current = null;
      setUrl((cur) => (cur.view === next.view ? cur : next));
      return;
    }
    const fromHistory = performance.now() - traversedAt.current < 1000;
    if (!first && !fromHistory && viewNow.current !== next.view) {
      // A link on this page brought the other view (Home or the logo while the Map is open): the same slide as a tap.
      switchFrom.current = switchRef.current?.getBoundingClientRect() ?? null;
      setSliding(true);
      if (next.view === "map") void import("@/components/area-map").catch(() => {});
    } else {
      setRest(next.view);
    }
    setUrl((cur) => (cur.view === next.view ? cur : next));
  }, []);

  // Cleared first, then set: a new line is read out even when it repeats the last.
  // Not when focus was just moved to the heading with this text (read out already).
  const pending = useRef<ReturnType<typeof setTimeout>>(undefined);
  const quiet = useRef<{ text: string; until: number } | null>(null);
  const announce = useCallback((text: string) => {
    clearTimeout(pending.current);
    setStatus("");
    const q = quiet.current;
    quiet.current = null;
    if (!text || (q && q.text === text && Date.now() < q.until)) return;
    pending.current = setTimeout(() => setStatus(text), 150);
  }, []);
  useEffect(() => () => clearTimeout(pending.current), []);

  // Home asks for the position once it has loaded. Left (or hidden) before the ask went out: it asks when shown again.
  useEffect(() => {
    const c = new AbortController();
    askOnOpen(c.signal);
    return () => c.abort();
  }, []);

  // The Map opened or closed: the phone search docks or comes back (home-search.tsx), in the same moment as the slide.
  useEffect(() => {
    window.dispatchEvent(new Event(VIEW_EVENT));
  }, [value]);

  // The slide settles when the panel coming in ends its transition (transform, or opacity under Reduce Motion), or,
  // without one (no @starting-style support), after the motion's duration. A tap mid-way restarts the wait.
  useEffect(() => {
    if (!sliding) return;
    const incoming = value === "map" ? mapRef.current : listRef.current;
    const done = () => {
      setSliding(false);
      setRest(value);
      // Home (or the logo) tapped right after Map, before the switch's own URL change reached the router: the URL
      // already says the List, so the List it is, with the same slide back.
      if (value === "map" && new URLSearchParams(window.location.search).get("view") !== "map") {
        tapped.current = null;
        switchFrom.current = switchRef.current?.getBoundingClientRect() ?? null;
        setSliding(true);
        setUrl({ view: "list" });
      }
    };
    const onEnd = (e: TransitionEvent) => {
      if (e.target === incoming && (e.propertyName === "transform" || e.propertyName === "opacity")) done();
    };
    incoming?.addEventListener("transitionend", onEnd);
    const timer = setTimeout(done, motionMs() + 150);
    return () => {
      incoming?.removeEventListener("transitionend", onEnd);
      clearTimeout(timer);
    };
  }, [sliding, value]);

  // The switch glides from where it was to its new place (in the page, or floating over the map), on the same
  // spring as the views: measured from where it is on screen, so a second tap mid-way turns it around.
  useLayoutEffect(() => {
    const el = switchRef.current;
    const from = switchFrom.current;
    switchFrom.current = null;
    if (!el || !from) return;
    el.style.transition = "none";
    el.style.transform = "";
    // Reduce Motion: it is simply in its new place (nothing travels).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.transition = "";
      return;
    }
    const to = el.getBoundingClientRect();
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      el.style.transition = "";
      return;
    }
    el.style.transform = `translate(${dx}px, ${dy}px)`;
    el.getBoundingClientRect();
    el.style.transition = "transform var(--motion-duration) var(--motion-spring), opacity var(--motion-duration) var(--motion-spring)";
    el.style.transform = "";
    const clear = (e: TransitionEvent) => {
      if (e.target !== el || e.propertyName !== "transform") return;
      el.style.transition = "";
      el.removeEventListener("transitionend", clear);
    };
    el.addEventListener("transitionend", clear);
  }, [value]);

  // The page under the Map doesn't scroll and loses its height (the List is hidden): back on the List, it
  // returns to where it was when the Map opened.
  const listScroll = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (value !== "list" || listScroll.current === null) return;
    scroller().scrollTop = listScroll.current;
    listScroll.current = null;
  }, [value]);

  // Home left for another page: Next keeps it, hidden, and runs this cleanup. It is put back on the List here,
  // while hidden, so it is shown again on the List: Home or the logo from another page then shows the List at
  // once, with no slide, no map built and no tiles or map data until the Map is tapped (4号, owner 2026-12-21).
  // A Map still showing when it comes back would start building (and loading tiles) before its URL is read.
  // Back or Forward to ?view=map shows the Map again (onUrl, revealed), where it was.
  useLayoutEffect(
    () => () => {
      revealed.current = true;
      tapped.current = null;
      switchFrom.current = null;
      shown.current = "list";
      listScroll.current = null;
      setSliding(false);
      setRest("list");
      setUrl((cur) => (cur.view === "list" ? cur : { view: "list" }));
    },
    [],
  );

  // Map -> List by a link (a city): its focused link leaves with the Map panel
  // (now, or after the panel's exit), so focus moves to the results heading.
  useEffect(() => {
    const was = shown.current;
    shown.current = value;
    if (was !== "map" || value !== "list") return;
    const active = document.activeElement;
    if (active && active !== document.body && !mapRef.current?.contains(active)) return;
    const heading = listRef.current?.querySelector<HTMLElement>("#results-count");
    if (!heading) return listTabRef.current?.focus();
    heading.focus();
    // Its line may already be on its way to the status line, or come right after: once is enough.
    clearTimeout(pending.current);
    quiet.current = { text: heading.textContent ?? "", until: Date.now() + 1000 };
  }, [value]);

  function select(v: string) {
    const view: CatalogueView = v === "map" ? "map" : "list";
    if (view === value) return;
    // The List's place, kept only when it is the List that leaves (a tap back mid-slide keeps the first one).
    if (view === "map" && !sliding) listScroll.current = scroller().scrollTop;
    switchFrom.current = switchRef.current?.getBoundingClientRect() ?? null;
    shown.current = view; // chosen here, so focus stays on the tab
    setMoved(true); // the switch's thumb slides from now on (not for the URL's tab on load)
    setSliding(true);
    tapped.current = view;
    // The map's code starts downloading now, while the Map slides in; the map is built once it has settled.
    if (view === "map") void import("@/components/area-map").catch(() => {});
    setUrl((cur) => ({ ...cur, view }));
    const sp = new URLSearchParams(window.location.search);
    if (view === "map") sp.set("view", "map");
    else sp.delete("view");
    const s = sp.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}${window.location.hash}`);
  }

  return (
    <StatusContext value={announce}>
      <p role="status" className="sr-only">
        {status}
      </p>
      <Suspense fallback={null}>
        <UrlSync onChange={onUrl} />
      </Suspense>
      <Tabs value={value} onValueChange={select} data-catalogue-view={value} className="gap-6">
        {/* Over the map it floats on glass (globals.css: what floats over content is glass, with body-colour text):
            the frame carries the glass and the position, the track inside goes clear. One element either way, so
            the tabs keep focus across the switch; the frame is what glides (see above). */}
        <div
          ref={switchRef}
          className={
            value === "map"
              ? "fixed inset-x-4 top-[calc(var(--top-bar-h)+0.5rem)] z-35 rounded-lg shadow-sm glass md:inset-x-auto md:start-4 md:top-[calc(var(--site-header-h)+1rem)] md:w-80"
              : "relative z-35"
          }
        >
        <TabsList
          aria-label={t("Browse view")}
          className={`${SEGMENTED_TRACK} sm:w-80 ${value === "map" ? "bg-transparent text-foreground sm:w-full" : ""}`}
        >
          <SegmentedThumb count={2} index={value === "map" ? 1 : 0} moved={moved} />
          <TabsTrigger ref={listTabRef} value="list" className={SEGMENTED_TAB}>
            <ListIcon aria-hidden />
            {t.ctx("browse view tab", "List")}
          </TabsTrigger>
          <TabsTrigger value="map" className={SEGMENTED_TAB}>
            <MapIcon aria-hidden />
            {t("Map")}
          </TabsTrigger>
        </TabsList>
        </div>
        <TabsContent
          ref={listRef}
          value="list"
          forceMount
          data-catalogue-panel="list"
          data-present={listPresent}
          data-off={value === "map" || undefined}
          data-enter={(sliding && value === "list") || undefined}
          data-sliding={sliding || undefined}
          // Under the Map it stays laid out but unseen (not display: none): coming back is cheap, with no layout
          // of the whole list mid-slide, and it keeps its scroll position. Unseen also means out of the tab order
          // and the accessibility tree.
          className="text-base data-[present=false]:invisible"
        >
          {list}
        </TabsContent>
        {/* The full-screen layer is the panel itself (a transform on an element around it would move what is
            fixed inside it): between the phone bars, under the desktop header. Its content mounts the first time
            it opens and then stays: behind the List it is unseen and inert (no taps, no focus, out of the
            accessibility tree) and does nothing (map-motion.ts). data-map-full only while it is on screen, so
            the page lock (globals.css) can never hold a closed map. */}
        <TabsContent
          ref={mapRef}
          value="map"
          forceMount
          inert={!mapPresent}
          data-catalogue-panel="map"
          data-map-full={mapPresent ? "" : undefined}
          data-present={mapPresent}
          data-off={value === "list" || undefined}
          data-enter={(sliding && value === "map") || undefined}
          data-sliding={sliding || undefined}
          className={`fixed inset-x-0 top-(--top-bar-h) bottom-(--bottom-nav-h) z-30 flex bg-background text-base md:top-(--site-header-h) md:bottom-0 ${mapOpened ? "data-[present=false]:invisible" : "data-[present=false]:hidden"}`}
        >
          {/* Only the first way in waits: a map already built stays (sliding out, behind the List, sliding back). */}
          <MapMotionContext value={{ settled: rest === "map" || (value === "map" && !sliding), active: mapPresent }}>
            {mapOpened && map}
          </MapMotionContext>
        </TabsContent>
      </Tabs>
    </StatusContext>
  );
}


/** --motion-duration in milliseconds (the browser gives it as "0.515s"; "150ms" or so under Reduce Motion). */
function motionMs(): number {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--motion-duration").trim();
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return 515;
  return v.endsWith("ms") ? n : v.endsWith("s") ? n * 1000 : n;
}

/** What the page scrolls in: the content area on phones (layout.tsx), the page from md up. */
function scroller(): Element {
  const app = document.querySelector("[data-app-scroll]");
  return app && getComputedStyle(app).overflowY !== "visible" && window.matchMedia("(width < 48rem)").matches
    ? app
    : (document.scrollingElement ?? document.documentElement);
}

/** Reports the URL's tab (useSearchParams can't run while prerendering, hence its own boundary). */
function UrlSync({ onChange }: { onChange: (s: UrlState) => void }) {
  const p = paramsFromSearch(useSearchParams());
  useLayoutEffect(() => onChange({ view: p.view }), [onChange, p.view]);
  return null;
}
