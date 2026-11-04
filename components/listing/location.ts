import "server-only";
import { cellsFor } from "@/lib/geocode/cells";
import { labelCell } from "@/lib/geocode/label";
import type { Cell } from "@/lib/location";
import type { createClient } from "@/lib/supabase/server";
import { ADDRESS_NO_NAME, ADDRESS_RATE, ADDRESS_UNAVAILABLE, LISTING_FIELD_ERRORS, type ListingErrors, type ListingLocation } from "./shared";

// A listing's meeting address on the server (supabase/23), for ./actions.ts:
// 1. place(): the caller's public cell for the point (item_location_cell; the
//    database alone knows the lender's offset), and the area label for it:
//    the one stored for that cell (an edit), else the one the browser found
//    for exactly that cell (loc.area, the person's own input, checked in
//    ./shared.ts), else lib/geocode/label.ts (LocationIQ, counted). The wide
//    cell when the lender asked for it, or when the fine cell has no
//    neighbourhood, suburb, district, city, town or village name (a rural
//    spot): then autoWide. A browser name for the wide cell of a fine spot
//    says the browser found the fine one rural: taken as autoWide (it only
//    makes the lender's own listing less precise).
// 2. saveLocation(): set_item_location writes the address, the point and the
//    label together. If the cell moved meanwhile (area_cell_changed) it is
//    placed and labelled again, once.
// The point is passed on exactly as posted (at most 6 decimals, never
// rounded here): a point moved onto the grid would be its own public cell.

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** What is stored now (an edit): the public cell and its label, reused when the new point lands in the same cell. */
export type StoredArea = { approx: { lat: number; lng: number; step: 0.01 | 0.05 } | null; city: string };

export type Placed = { ok: true; area: string; cell: Cell; wide: boolean } | { ok: false; error: string; fields?: ListingErrors };
export type Saved = { ok: true; wide: boolean; autoWide: boolean } | { ok: false; error: string; fields?: ListingErrors };

const sameCell = (a: StoredArea["approx"] | undefined, b: Cell) => !!a && a.step === b.step && a.lat === b.lat && a.lng === b.lng;

const addressError = (error: string) => ({ ok: false as const, error, fields: { address: error } });

/** `itemId`: the listing being edited (its cell then never comes from its own stored point, supabase/25). */
export async function place(supabase: Supabase, uid: string, loc: ListingLocation, stored?: StoredArea, itemId?: string): Promise<Placed> {
  let cells;
  try {
    cells = await cellsFor(supabase, loc.address, { lat: loc.lat, lng: loc.lng }, itemId);
  } catch {
    return addressError(ADDRESS_UNAVAILABLE);
  }
  if (!cells.ok) return cells.error === "invalid" ? addressError(LISTING_FIELD_ERRORS.address) : addressError(ADDRESS_UNAVAILABLE);
  const posted = loc.area;
  const label = async (cell: Cell) => {
    if (stored && sameCell(stored.approx, cell) && stored.city.trim()) return { ok: true as const, label: stored.city.trim(), rural: false };
    if (posted && sameCell(posted.cell, cell)) return { ok: true as const, label: posted.label, rural: false };
    return labelCell(supabase, uid, cell);
  };
  // no_name, for the wide area too: nothing names the place at all.
  const fail = (e: "rate_limited" | "unavailable" | "no_name") =>
    addressError(e === "rate_limited" ? ADDRESS_RATE : e === "no_name" ? ADDRESS_NO_NAME : ADDRESS_UNAVAILABLE);

  if (loc.wide) {
    const wide = await label(cells.wideCell);
    return wide.ok ? { ok: true, area: wide.label, cell: cells.wideCell, wide: true } : fail(wide.error);
  }
  if (posted && sameCell(posted.cell, cells.wideCell)) return { ok: true, area: posted.label, cell: cells.wideCell, wide: true };
  const fine = await label(cells.cell);
  // Nothing at all around the fine cell's centre (open water, a remote coast): the wider area may have a name,
  // as for a rural spot.
  if (!fine.ok && fine.error === "no_name") {
    const wide = await label(cells.wideCell);
    return wide.ok ? { ok: true, area: wide.label, cell: cells.wideCell, wide: true } : fail(wide.error);
  }
  if (!fine.ok) return fail(fine.error);
  if (!fine.rural) return { ok: true, area: fine.label, cell: cells.cell, wide: false };
  const wide = await label(cells.wideCell);
  return wide.ok ? { ok: true, area: wide.label, cell: cells.wideCell, wide: true } : fail(wide.error);
}

/** `first`: the placement already made for this save (createListing labels before its insert). */
export async function saveLocation(
  supabase: Supabase,
  uid: string,
  itemId: string,
  loc: ListingLocation,
  first: Placed | null,
  stored?: StoredArea,
): Promise<Saved> {
  // The cell as set_item_location works it out for this item (it passes the item along itself).
  let placed = first ?? (await place(supabase, uid, loc, stored, itemId));
  for (let attempt = 0; ; attempt++) {
    if (!placed.ok) return placed;
    const { error } = await supabase.rpc("set_item_location", {
      p_item: itemId,
      p_address: loc.address,
      p_lat: loc.lat,
      p_lng: loc.lng,
      p_wide: placed.wide,
      p_area: placed.area,
      p_cell_lat: placed.cell.lat,
      p_cell_lng: placed.cell.lng,
    });
    if (!error) return { ok: true, wide: placed.wide, autoWide: placed.wide && !loc.wide };
    const m = error.message ?? "";
    if (m.includes("area_cell_changed") && attempt === 0) {
      // Placed again from the database's cell; nothing stored is reused.
      placed = await place(supabase, uid, loc, undefined, itemId);
      continue;
    }
    if (m.includes("address_invalid") || m.includes("location_invalid")) return addressError(LISTING_FIELD_ERRORS.address);
    return { ok: false, error: ADDRESS_UNAVAILABLE };
  }
}
