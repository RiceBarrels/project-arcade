"use client";

import { createContext, useContext } from "react";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/i18n/client";
import { distanceKm, type LatLng } from "@/lib/location";
import { cn } from "@/lib/utils";

/**
 * The visitor's position, rounded (useRoundedPosition), where cards are
 * ordered by their distance from it: the list sorted by Nearest
 * (./sortable-grid.tsx) and Home's Near you row (./home-shelves.tsx); else
 * null. Outside those (the other rows, profiles) there is no provider: no badge.
 */
export const DistanceFrom = createContext<LatLng | null>(null);

/**
 * The cards' order comes from the visitor's position (Near you, Nearest): their
 * links don't prefetch as they come into view (./card-link.tsx), so which pages
 * load doesn't follow that order.
 */
export const PositionOrder = createContext(false);

/**
 * How far an item's public area is from the visitor, on its card where the
 * cards are ordered by distance (docs/copy-en.md 37.6). Worked out here, in the
 * browser, from the public area only: about, whole kilometres, at least 1 (a
 * public area can sit about 1.5 km from the meeting place, so nothing closer
 * is claimed). A wider area (step 0.05, about 5 km across) can be several
 * kilometres off, so it says so. No area, no badge. The outline badge on the
 * page background, in the text colour: it reads on any illustration, and isn't
 * taken for the status badge (owner, 2026-11-03).
 */
export function DistanceBadge({ approx, className }: { approx: (LatLng & { step?: number }) | null; className?: string }) {
  const t = useT();
  const from = useContext(DistanceFrom);
  if (!from || !approx) return null;
  const km = distanceKm(from, approx);
  const distance = t.number(Math.max(1, Math.round(km)), { style: "unit", unit: "kilometer", unitDisplay: "short" });
  return (
    <Badge variant="outline" className={cn("bg-background", className)}>
      {approx.step === 0.05 ? t("About {distance} away (rough area)", { distance }) : t("About {distance} away", { distance })}
    </Badge>
  );
}
