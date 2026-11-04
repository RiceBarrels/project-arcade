import "server-only";
import type { Item } from "@/lib/domain";
import { parseCell } from "@/lib/location";

// The item columns every listing read selects (the catalogue, the queue, my
// listings, the edit page), and the one normaliser for them. approx_* are
// the public area cell (supabase/23, set by the database from the meeting
// address); the exact address is never among them (item_locations, owner only).

export const ITEM_COLUMNS =
  "id, owner_id, title, category, safety_ack, description, condition, is_free, fee_amount, fee_period, damage_price, damage_waived, currency, city, approx_lat, approx_lng, approx_step, photos, status, created_at";

export type ItemRow = Omit<Item, "approx"> & { approx_lat?: unknown; approx_lng?: unknown; approx_step?: unknown };

/** PostgREST returns numeric columns as numbers or strings depending on size; the cell comes back as `approx`. */
export function normaliseItem(row: ItemRow): Item {
  const { approx_lat, approx_lng, approx_step, ...rest } = row;
  const cell = parseCell(approx_lat, approx_lng, approx_step);
  return {
    ...rest,
    fee_amount: rest.fee_amount == null ? null : Number(rest.fee_amount),
    damage_price: Number(rest.damage_price),
    photos: rest.photos ?? [],
    approx: cell ? { lat: cell.lat, lng: cell.lng, step: cell.step } : null,
  };
}
