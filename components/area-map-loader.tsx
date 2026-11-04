"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useT } from "@/i18n/client";
import type { MapPoint } from "@/lib/data/browse";

// Holds the lazy import of the map (components/area-map.tsx), so the home
// page itself ships none of MapLibre. The Map tab renders this only when it
// is open (Radix Tabs mount the active panel only), and that is when the
// chunk, the CSS and the tiles load. Copy: docs/copy-en.md section 28.1.

// Tall enough to move around in on a phone, never the whole screen (the page still scrolls past it).
const FRAME = "h-[min(70svh,35rem)] overflow-hidden rounded-lg border border-border bg-muted shadow-sm";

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
  capped,
  filtersOn,
  clearHref,
  areaChosen,
}: {
  points: MapPoint[] | null;
  capped: boolean;
  filtersOn: boolean;
  clearHref: string;
  areaChosen: boolean;
}) {
  const t = useT();
  const [failed, setFailed] = useState(false);
  return (
    // dir="ltr": MapLibre places its controls with left/right, and the map
    // itself has no reading direction. The page around it keeps its own.
    <div dir="ltr" role="region" aria-label={t("Map of items, approximate areas")} className={FRAME}>
      {failed || !points ? <Failed /> : <AreaMap points={points} capped={capped} filtersOn={filtersOn} clearHref={clearHref} areaChosen={areaChosen} onFail={() => setFailed(true)} />}
    </div>
  );
}
