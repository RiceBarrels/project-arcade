"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useT } from "@/i18n/client";
import { hasFilters, paramsFromSearch } from "./params";

/**
 * While the results load after a search or a chip: a loading line in their
 * place, and the shelves hidden at once ([data-home-results], as the results
 * do), instead of the old shelves staying up until the results arrive. In
 * the prerendered page no URL is known, so it renders nothing there and the
 * shelves show. Not a live region: the count line is read out once the
 * results are in (results-heading.tsx).
 */
export function ResultsPending() {
  return (
    <Suspense fallback={null}>
      <Pending />
    </Suspense>
  );
}

function Pending() {
  const t = useT();
  const p = paramsFromSearch(useSearchParams());
  if (!hasFilters(p)) return null;
  return (
    <p data-home-results="" className="font-semibold">
      {t("Loading…")}
    </p>
  );
}
