import "server-only";
import type { Cell } from "@/lib/location";
import type { createClient } from "@/lib/supabase/server";
import { formatAreaLabel } from "./area-label";
import { failureOf, reverse } from "./index";
import { takeQuota } from "./quota";

// The public area label of a cell (items.city), for the listing actions
// (components/listing/actions.ts). In this order:
// 1. the lender's own listing already in that cell (an owner read; free);
// 2. this server instance's memory, for 24 hours;
// 3. one counted lookup (geocode_take('label')) of the cell centre.
// Only ever keyed and looked up by a Cell (the public area), never by an
// exact point or an address. Not shared between instances on purpose.

type Client = Awaited<ReturnType<typeof createClient>>;

export type CellLabel = { label: string; rural: boolean };
/** no_name: the geocoder answered, but has no name at all for this cell (open water, a remote coast). */
export type LabelResult = ({ ok: true } & CellLabel) | { ok: false; error: "rate_limited" | "unavailable" | "no_name" };

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 5000;
const memory = new Map<string, CellLabel & { at: number }>();

const keyOf = (cell: Cell) => `${cell.step}|${cell.lat}|${cell.lng}`;

export async function labelCell(supabase: Client, userId: string, cell: Cell): Promise<LabelResult> {
  // 1. A listing of theirs in the same cell already has its label (a wide cell's listing is wide too).
  const { data: own } = await supabase
    .from("items")
    .select("city")
    .eq("owner_id", userId)
    .eq("approx_lat", cell.lat)
    .eq("approx_lng", cell.lng)
    .eq("approx_step", cell.step)
    .limit(1);
  const ownLabel = (own as { city: string | null }[] | null)?.[0]?.city?.trim();
  if (ownLabel) return { ok: true, label: ownLabel, rural: false };

  // 2. Looked up here in the last day.
  const key = keyOf(cell);
  const hit = memory.get(key);
  if (hit && Date.now() - hit.at < DAY_MS) return { ok: true, label: hit.label, rural: hit.rural };

  // 3. Counted, then asked.
  try {
    if (!(await takeQuota(supabase, userId, "label"))) return { ok: false, error: "rate_limited" };
    const parts = await reverse(cell.lat, cell.lng, "area");
    const found = parts && formatAreaLabel(parts);
    if (!found) return { ok: false, error: "no_name" };
    if (memory.size >= MAX_ENTRIES) memory.delete(memory.keys().next().value!);
    memory.set(key, { ...found, at: Date.now() });
    return { ok: true, ...found };
  } catch (e) {
    // GeocodeError (no provider, an outage, the provider's rate limit) or anything else: no label, so nothing is saved.
    return { ok: false, error: failureOf(e) };
  }
}
