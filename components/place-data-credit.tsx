"use client";

import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/**
 * The data credit shown near place information that came from the address
 * service (docs/copy-en.md 37.3): the item page's meeting area, the loan
 * thread's meeting place: LocationIQ's attribution text word for word (the
 * OpenStreetMap credit and its licence), and the link-back its free plan asks
 * for next to results from its search.
 */
export function PlaceDataCredit({ className, tabIndex }: { className?: string; tabIndex?: number }) {
  const t = useT();
  return (
    <p className={cn("text-xs", className)}>
      {t.rich("Data © <osm>OpenStreetMap</osm> contributors, ODbL 1.0. Search by <liq>LocationIQ.com</liq>", {
        osm: (c) => (
          <a href="https://www.openstreetmap.org/copyright" tabIndex={tabIndex} className="underline underline-offset-4">
            {c}
          </a>
        ),
        liq: (c) => (
          <a href="https://locationiq.com/?ref=link-back" tabIndex={tabIndex} className="underline underline-offset-4">
            {c}
          </a>
        ),
      })}
    </p>
  );
}
