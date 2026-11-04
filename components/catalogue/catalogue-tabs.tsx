"use client";

import { createContext, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ListIcon, MapIcon } from "lucide-react";
import { askOnOpen } from "@/components/my-position";
import { SEGMENTED_TAB, SEGMENTED_TRACK, SegmentedThumb } from "@/components/segmented";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n/client";
import { paramsFromSearch, type CatalogueView } from "./params";

// The home page's List / Map switch, always at the top: List is the shelves
// or the results, Map the same selection as areas on a map (map-panel.tsx).
//
// The tab is in the URL (?view=map) for sharing and reloads, but it is not a
// history step: switching replaces the entry (history.replaceState, which
// Next keeps in sync with useSearchParams), so Back leaves the page as before.
// The server never reads ?view: the List panel holds the shelves, which stay
// in the prerendered page (no URL is known there), so the switch starts on
// List and UrlSync moves it to the URL's tab once the page runs. A link with
// ?view=map shows the List for that moment; the map itself only loads in
// the browser anyway.
//
// The List panel stays mounted while the Map is open (hidden), so the
// shelves keep their scroll positions and photos. The Map panel mounts only
// while open: that is when the map code, styles and tiles load.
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
  const shown = useRef(value);

  const onUrl = useCallback((next: UrlState) => {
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
    shown.current = view; // chosen here, so focus stays on the tab
    setMoved(true); // the switch's thumb slides from now on (not for the URL's tab on load)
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
      <Tabs value={value} onValueChange={select} className="gap-6">
        <TabsList aria-label={t("Browse view")} className={`${SEGMENTED_TRACK} sm:w-80`}>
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
        <TabsContent ref={listRef} value="list" forceMount className="text-base data-[state=inactive]:hidden">
          {list}
        </TabsContent>
        <TabsContent ref={mapRef} value="map" className="text-base">
          {map}
        </TabsContent>
      </Tabs>
    </StatusContext>
  );
}


/** Reports the URL's tab (useSearchParams can't run while prerendering, hence its own boundary). */
function UrlSync({ onChange }: { onChange: (s: UrlState) => void }) {
  const p = paramsFromSearch(useSearchParams());
  useLayoutEffect(() => onChange({ view: p.view }), [onChange, p.view]);
  return null;
}
