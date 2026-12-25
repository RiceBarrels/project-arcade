"use client";

import { useState } from "react";
import { useT } from "@/i18n/client";
import type { Cell } from "@/lib/location";
import { cn } from "@/lib/utils";
import { LazyPickerMap, MAP_FRAME } from "./lazy-map";

/**
 * The overview's meeting area as visitors who aren't signed in see it: a
 * still map of the shaded public area, no pin (docs/copy-en.md 37.1; its
 * caption 42.6 (C): signed-in members see the exact spot). `cell` is the one shown
 * to others, from the address field's onChange: `wide ? wideCell : cell`.
 * Nothing loads until `active` (the overview on screen); after that it stays.
 * Without a cell, or when the map can't load, nothing is shown.
 */
export function AreaPreview({ cell, active }: { cell: Cell | null; active: boolean }) {
  const t = useT();
  const [loaded, setLoaded] = useState(active);
  if (active && !loaded) setLoaded(true);
  const [failed, setFailed] = useState(false);
  if (!cell || failed) return null;
  const caption = t("This shaded area is what visitors who aren't signed in see. Signed-in members see your exact spot.");
  return (
    <figure className="space-y-2">
      <div className={cn("h-40", MAP_FRAME)}>
        {loaded && <LazyPickerMap start={null} cell={cell} label={caption} onFail={() => setFailed(true)} />}
      </div>
      <figcaption className="text-sm">{caption}</figcaption>
    </figure>
  );
}
