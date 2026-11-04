"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useT } from "@/i18n/client";
import type PickerMap from "./picker-map";

// The lazy import of the listing form's map (./picker-map.tsx), so the form
// ships none of MapLibre: the chunk, the CSS and the tiles load when a map is
// first shown (the address step, the overview's preview).

/** The map's frame (as the home map's, components/area-map-loader.tsx). */
export const MAP_FRAME = "overflow-hidden rounded-lg border border-border bg-muted shadow-sm";

/** Fills the frame while the map loads, or instead of it. */
export function MapMessage({ children }: { children: React.ReactNode }) {
  const t = useT();
  return (
    <p role="status" dir={t.dir} className="flex size-full items-center justify-center p-6 text-center font-bold">
      {children}
    </p>
  );
}

function Loading() {
  const t = useT();
  return <MapMessage>{t("Loading map...")}</MapMessage>;
}

/** A failed chunk download: the same as a map that couldn't start. */
function ChunkFailed({ onFail }: { onFail: () => void }) {
  useEffect(() => onFail(), [onFail]);
  return null;
}

export const LazyPickerMap = dynamic(() => import("./picker-map").catch(() => ({ default: ChunkFailed as unknown as typeof PickerMap })), {
  ssr: false,
  loading: Loading,
});
