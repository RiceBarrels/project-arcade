import "server-only";
import { isUuid } from "@/lib/domain";
import type { LatLng } from "@/lib/location";
import { getCurrentUserId } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";

// Exact meeting spots for signed-in members (supabase/31-exact-spots.sql,
// item_spots; owner decisions 2026-12-20). Read through the member's own
// session at request time, never cached, never for a signed-out visitor: they
// keep the public cells (items.approx_*). The database leaves out a lender
// with a block either way, and refuses an anonymous Auth user or a profile
// without the 18+ confirmation. Before 31 is applied, when it refuses, or when
// the read fails, the answer is "no exact spots" and the cells stand in.

/** item_spots takes at most this many ids per call (31 raises spots_too_many above it). */
const SPOTS_PER_CALL = 1000;

const missingFunction = (error: { code?: string } | null) => error?.code === "PGRST202" || error?.code === "42883";
/** 31's own refusals (not a member for spots): the cells, without a log line. */
const refused = (error: { message?: string } | null) => /^(not_signed_in|spots_not_member):/.test(error?.message ?? "");

/**
 * The exact point of each of these items the viewer may see, by id. Empty for
 * a signed-out visitor, before 31, or when the read fails (the cells then
 * stand in).
 */
export async function exactSpots(ids: string[]): Promise<Map<string, LatLng>> {
  const spots = new Map<string, LatLng>();
  const wanted = [...new Set(ids.filter(isUuid))].slice(0, SPOTS_PER_CALL);
  if (wanted.length === 0) return spots;
  // The verified id only (no profile read): signed out, or Auth unreachable, is the cells.
  if (!(await getCurrentUserId())) return spots;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("item_spots", { p_ids: wanted });
  if (error) {
    if (!missingFunction(error) && !refused(error)) console.error("item_spots read failed", error.code);
    return spots;
  }
  for (const row of (data ?? []) as { id: unknown; lat: unknown; lng: unknown }[]) {
    const lat = Number(row.lat);
    const lng = Number(row.lng);
    if (typeof row.id === "string" && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      spots.set(row.id, { lat, lng });
    }
  }
  return spots;
}

/** One item's exact spot for the viewer, or null (signed out, no location, hidden, before 31). */
export async function exactSpot(id: string): Promise<LatLng | null> {
  return (await exactSpots([id])).get(id) ?? null;
}
