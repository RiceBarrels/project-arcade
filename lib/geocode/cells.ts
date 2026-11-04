import "server-only";
import { parseCell, type Cell, type LatLng } from "@/lib/location";
import type { createClient } from "@/lib/supabase/server";
import { GeocodeError } from "./errors";
import { geocoderMode } from "./index";
import { fixtureCells } from "./providers/fixture";

// The caller's own public cells for a point (supabase/23,
// item_location_cell): the fine one (0.01 degree) and the wide one (0.05).
// Only the database knows the lender's offset, so it is the only source;
// fixture mode uses a stand-in without an offset and calls no database
// function. No provider call and no quota.

type Client = Awaited<ReturnType<typeof createClient>>;

export type CellsResult = { ok: true; cell: Cell; wideCell: Cell } | { ok: false; error: "signed_out" | "invalid" };

/**
 * GeocodeError when it can't be worked out (no geocoder set up, the function missing, an outage).
 * `itemId`: the listing being edited (supabase/25): its own stored point is never reused for it, so moving
 * its pin a little takes effect. The database only reads the caller's own rows for it.
 */
export async function cellsFor(supabase: Client, address: string, point: LatLng, itemId?: string): Promise<CellsResult> {
  const mode = geocoderMode();
  if (mode === "fixture") return { ok: true, ...fixtureCells(point) };
  if (!mode) throw new GeocodeError();
  const { data, error } = await supabase.rpc("item_location_cell", {
    p_address: address,
    p_lat: point.lat,
    p_lng: point.lng,
    ...(itemId ? { p_item: itemId } : {}),
  });
  if (error) {
    if (error.message.includes("not_signed_in")) return { ok: false, error: "signed_out" };
    if (error.message.includes("location_invalid")) return { ok: false, error: "invalid" };
    throw new GeocodeError();
  }
  const row: unknown = Array.isArray(data) ? data[0] : data;
  const r = row && typeof row === "object" ? (row as Record<string, unknown>) : {};
  const cell = parseCell(r.lat, r.lng, 0.01);
  const wideCell = parseCell(r.wide_lat, r.wide_lng, 0.05);
  if (!cell || !wideCell) throw new GeocodeError();
  return { ok: true, cell, wideCell };
}
