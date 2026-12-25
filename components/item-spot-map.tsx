"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { MAP_FRAME, MapMessage } from "@/components/listing/lazy-map";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** A failed chunk download: the same as a map that couldn't start. */
function ChunkFailed({ onFail }: { onFail: () => void }) {
  useEffect(() => onFail(), [onFail]);
  return null;
}

function Loading() {
  const t = useT();
  return <MapMessage>{t("Loading map...")}</MapMessage>;
}

// The map's code, styles and tiles load with this section only (signed-in members, an item with a spot).
const SpotMap = dynamic(() => import("./spot-map").catch(() => ({ default: ChunkFailed as unknown as typeof import("./spot-map").default })), {
  ssr: false,
  loading: Loading,
});

/**
 * The item page's exact meeting spot, for signed-in members (supabase/31,
 * owner 2026-12-20; app/[locale]/item/[id]/page.tsx): a street-level map with
 * the spot in the middle that zooms with two buttons or a pinch and never
 * takes over the page's scrolling (./spot-map.tsx). When the map can't load,
 * only the caption stays.
 */
export function ItemSpotMap({ lat, lng, label, caption }: { lat: number; lng: number; label: string; caption: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="space-y-2 pt-1">
      {!failed && (
        <div className={cn("h-56", MAP_FRAME)}>
          <SpotMap lat={lat} lng={lng} label={label} onFail={() => setFailed(true)} />
        </div>
      )}
      <figcaption className="text-sm">{caption}</figcaption>
    </figure>
  );
}
