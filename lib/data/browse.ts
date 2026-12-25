import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getCategory, type ItemWithQueue } from "@/lib/domain";
import { listItemsByIds } from "./catalogue";
import { parseCell, type Bbox } from "@/lib/location";
import { createPublicClient } from "@/lib/supabase/server";

// The home map's points (supabase/23, map_points): the same search words,
// category, Free and Ready rules as the list (lib/data/catalogue.ts,
// listItems), newest first, each item as its public cell only (never an
// exact point). A public read for everyone, cached with the list ("items"),
// so whatever refreshes the list refreshes the map. With a map area
// ("Search this area", lib/location.ts snapBbox) only cells inside it.

/**
 * One item on the home map: its public cell (lat, lng, step) from map_points, or, for a signed-in member,
 * its exact meeting spot in lat and lng with `exact` set (lib/data/spots.ts; components/catalogue/map-panel.tsx).
 */
export type MapPoint = { id: string; title: string; lat: number; lng: number; step: 0.01 | 0.05; exact?: true };

/** Points travel in the page; more than this many show the newest ones with a cap notice. */
export const MAP_POINTS_LIMIT = 1000;

export async function mapPoints(f: {
  q?: string;
  category?: string;
  free?: boolean;
  ready?: boolean;
  bbox?: Bbox | null;
}): Promise<{ points: MapPoint[]; total: number; capped: boolean }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("items");
  const supabase = createPublicClient();
  const q = f.q?.replace(/\s+/g, " ").trim().slice(0, 80);
  const category = f.category && getCategory(f.category) ? f.category : undefined;
  // Only the arguments in use (the function has defaults for the rest).
  const args: Record<string, string | number | boolean> = { p_limit: MAP_POINTS_LIMIT };
  if (q) args.p_q = q;
  if (category) args.p_category = category;
  if (f.free) args.p_free = true;
  if (f.ready) args.p_ready = true;
  if (f.bbox) Object.assign(args, { p_west: f.bbox.west, p_south: f.bbox.south, p_east: f.bbox.east, p_north: f.bbox.north });
  const { data, error } = await supabase.rpc("map_points", args);
  if (error) throw error;
  const rows = (data ?? []) as { id: string; title: string; lat: unknown; lng: unknown; step: unknown; total: unknown }[];
  const points: MapPoint[] = [];
  for (const r of rows) {
    const cell = parseCell(r.lat, r.lng, r.step);
    if (cell && typeof r.id === "string") points.push({ id: r.id, title: String(r.title ?? ""), lat: cell.lat, lng: cell.lng, step: cell.step });
  }
  const total = Number(rows[0]?.total ?? 0) || points.length;
  return { points, total, capped: total > points.length };
}

/**
 * The List tab after "Search this area": every item whose public cell is in
 * the box, with the same filters, newest first (at most MAP_POINTS_LIMIT).
 * `total` counts them all.
 */
export async function listItemsInArea(f: { q?: string; category?: string; free?: boolean; ready?: boolean; bbox: Bbox }): Promise<{ items: ItemWithQueue[]; total: number }> {
  const { points, total } = await mapPoints(f);
  return { items: await listItemsByIds(points.map((p) => p.id)), total };
}
