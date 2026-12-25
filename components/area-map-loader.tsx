"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useT } from "@/i18n/client";
import { useMapMotion } from "@/components/catalogue/map-motion";
import type { MapPoint } from "@/lib/data/browse";

// Holds the lazy import of the map (components/area-map.tsx), so the home
// page itself ships none of MapLibre. The Map panel has no content until the
// person first opens it (catalogue-tabs.tsx), and the map is built once that
// first slide has settled: that is when the chunk, the CSS and the tiles
// load. Afterwards the map stays, behind the List (map-motion.ts). Copy:
// docs/copy-en.md section 28.1.

// The whole of its place (the Map panel, components/catalogue/catalogue-tabs.tsx).
const FRAME = "size-full overflow-hidden bg-muted";

/** Fills the map frame while the map loads, or instead of it. */
function Message({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <p role="status" dir={t.dir} className="flex size-full items-center justify-center p-6 text-center font-bold">
      {children}
    </p>
  );
}

function Loading() {
  const t = useT();
  return <Message>{t("Loading map...")}</Message>;
}

function Failed() {
  const t = useT();
  return <Message>{t("The map could not load. Use the list instead.")}</Message>;
}

// A failed chunk download shows the error message instead of throwing.
const AreaMap = dynamic(() => import("./area-map").catch(() => ({ default: Failed })), {
  ssr: false,
  loading: Loading,
});

/** `points`: null when they couldn't be read (the error message instead of the map). The rest: area-map.tsx. */
export function AreaMapLoader({
  points,
  ...rest
}: {
  points: MapPoint[] | null;
  capped: boolean;
  filtersOn: boolean;
  clearHref: string;
  areaChosen: boolean;
  live: boolean;
  onVisible: (ids: string[]) => void;
}) {
  const t = useT();
  const [failed, setFailed] = useState(false);
  // While the Map first slides in, its placeholder (the same as the chunk's loading one): MapLibre is built after.
  // Once built it stays (behind the List, and sliding back in).
  const { settled, active } = useMapMotion();
  // A map that couldn't start (the tile host down, say) is tried again the next time the Map opens: the failure
  // is forgotten once it is closed (the map then waits, unbuilt, until it is open again).
  if (failed && !active) setFailed(false);
  const [built, setBuilt] = useState(settled);
  if (settled && !built) setBuilt(true);
  return (
    // dir="ltr": MapLibre places its controls with left/right, and the map
    // itself has no reading direction. The page around it keeps its own.
    <div dir="ltr" role="region" aria-label={t("Map of items, approximate areas")} className={FRAME}>
      {/* Every item as its public area, for everyone (exact spots: a later release, with supabase/31). */}
      {failed || !points ? <Failed /> : built ? <AreaMap points={points} exact={false} {...rest} onFail={() => setFailed(true)} /> : <Loading />}
    </div>
  );
}
