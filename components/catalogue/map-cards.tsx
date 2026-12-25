"use server";

import type { ReactNode } from "react";
import { ItemCard } from "@/components/item-card";
import { listItemsByIds } from "@/lib/data/catalogue";
import { isUuid } from "@/lib/domain";
import { isLocale } from "@/lib/site";

// The cards of the list beside the full-screen map (map-view.tsx), fetched
// by the browser only while that list is on screen (desktop), after the map:
// a phone's Map page carries no cards at all (4号 N6, owner 2026-12-20).
// Read-only: public rows through the cached listItemsByIds (hidden items are
// never returned), so it caches and shows exactly what the list's cards do.
// The locale comes from the page, since a Server Action can't read it.

/** Ids per call; the list asks again for the next ones. */
const MAP_CARDS_BATCH = 24;
/** The cards' width in the list beside the map (two columns). */
const MAP_CARD_SIZES = "(min-width: 80rem) 13.5rem, (min-width: 64rem) 11.5rem, 10rem";

/**
 * The cards of these items, by id: `ok` with the ones that exist and anyone can see (an id without a card is
 * hidden or gone), or not `ok` when the read failed (the list asks again later). The ids are sorted, so the
 * cached read's key doesn't depend on their order.
 */
export async function loadMapCards(locale: unknown, ids: unknown): Promise<{ ok: true; cards: Record<string, ReactNode> } | { ok: false }> {
  if (!isLocale(locale) || !Array.isArray(ids)) return { ok: true, cards: {} };
  const wanted = [...new Set(ids.filter((id): id is string => typeof id === "string" && isUuid(id)))].slice(0, MAP_CARDS_BATCH).sort();
  if (wanted.length === 0) return { ok: true, cards: {} };
  try {
    const items = await listItemsByIds(wanted);
    return { ok: true, cards: Object.fromEntries(items.map((item) => [item.id, <ItemCard key={item.id} item={item} sizes={MAP_CARD_SIZES} locale={locale} />])) };
  } catch {
    return { ok: false };
  }
}
