import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getCategory, isUuid, type Item, type ItemWithQueue, type Profile, type ProfileStats } from "@/lib/domain";
import { createPublicClient } from "@/lib/supabase/server";
import { ITEM_COLUMNS, normaliseItem, type ItemRow } from "./item-rows";

// Public catalogue reads. They run as the anon role (no cookies), so they can
// live in "use cache" and prerender into the static shell. RLS only returns
// public rows here (non-hidden items, public profile fields).
// Tags: "items", "item:<id>", "profiles", "profile:<id>" for updateTag() once
// writes are enabled.

const PROFILE_COLUMNS = "id, display_name, city, bio, avatar_url, over_18_confirmed, created_at";

/** The function isn't in the database yet (supabase/19 not applied): fall back to the older path. */
const missingFunction = (error: { code?: string } | null) => error?.code === "PGRST202" || error?.code === "42883";

/** item_queue_lengths (supabase/19) takes at most 200 ids per call. */
const QUEUE_BATCH = 200;

/** Ready with search words: the matching available items read, newest first (map_points' cap, lib/data/browse.ts). */
const READY_SEARCH_READ = 1000;

/**
 * Queue lengths for a list of items: one item_queue_lengths call per 200
 * items (supabase/19; unknown ids count 0, rows come in no particular order).
 * Before 19 is applied, one item_queue_length call per item, as before.
 */
async function withQueueLengths(items: Item[]): Promise<ItemWithQueue[]> {
  if (items.length === 0) return [];
  const supabase = createPublicClient();
  const lengths = new Map<string, number>();
  for (let i = 0; i < items.length; i += QUEUE_BATCH) {
    const ids = items.slice(i, i + QUEUE_BATCH).map((it) => it.id);
    const { data, error } = await supabase.rpc("item_queue_lengths", { p_items: ids });
    if (missingFunction(error)) {
      const each = await Promise.all(items.map((it) => queueLength(it.id)));
      return items.map((it, n) => ({ ...it, queue_length: each[n] }));
    }
    if (error) throw error;
    for (const row of (data ?? []) as { item_id: string; queue_length: number }[]) lengths.set(row.item_id, Number(row.queue_length) || 0);
  }
  return items.map((it) => ({ ...it, queue_length: lengths.get(it.id) ?? 0 }));
}

export async function queueLength(itemId: string): Promise<number> {
  "use cache";
  cacheLife("minutes");
  cacheTag("items", `item:${itemId}`);
  const { data, error } = await createPublicClient().rpc("item_queue_length", { p_item: itemId });
  if (error) throw error;
  return typeof data === "number" ? data : 0;
}

/**
 * Build a safe PostgREST ilike pattern for free text. The value is sent as a
 * double-quoted PostgREST literal (so , . : ( ) are plain characters) with
 * " and \\ escaped; * is PostgREST's wildcard and LIKE's own % and _ are
 * escaped so they match literally.
 */
function ilikePattern(q: string) {
  const text = q.replace(/\s+/g, " ").trim().slice(0, 80);
  if (!text) return null;
  const like = text.replace(/[\\%_]/g, (c) => `\\${c}`).replace(/\*/g, " ");
  return `"*${like.replace(/["\\]/g, (c) => `\\${c}`)}*"`;
}

/**
 * Newest first. Quick filters (the chips, /?free=1 and ?ready=1):
 * `free` = free to borrow; `ready` = "Ready to borrow" as the badge says it,
 * available with nobody in line. The database picks the ready items
 * (ready_item_ids, supabase/19: it can see the queue, which RLS hides from
 * this public read), in its order and before its limit; their rows are then
 * read here as usual. Before 19 is applied: newest available items, three
 * times the limit, filtered by their queue lengths.
 */
export async function listItems(
  opts: { category?: string; q?: string; free?: boolean; ready?: boolean; limit?: number } = {},
): Promise<ItemWithQueue[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("items");
  const supabase = createPublicClient();
  const limit = opts.limit ?? 60;
  const category = opts.category && getCategory(opts.category) ? opts.category : undefined;
  const pattern = opts.q ? ilikePattern(opts.q) : null;

  // Ready alone: the database's own list (in its order, before its limit). Ready with search words
  // goes the general way below, so the words match first and the newest ready matches are kept,
  // as the map does it (map_points); ready_item_ids returns at most 120 ids, too few to match in.
  if (opts.ready && !pattern) {
    const { data: ready, error: readyError } = await supabase.rpc("ready_item_ids", {
      p_limit: limit,
      p_category: category ?? null,
      p_free: opts.free === true,
    });
    if (!missingFunction(readyError)) {
      if (readyError) throw readyError;
      const ids = ((ready ?? []) as { id: string }[]).map((r) => r.id);
      if (ids.length === 0) return [];
      const { data, error } = await supabase.from("items").select(ITEM_COLUMNS).in("id", ids).neq("status", "hidden");
      if (error) throw error;
      const order = new Map(ids.map((id, n) => [id, n]));
      const items = (data as ItemRow[]).map(normaliseItem).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
      return withQueueLengths(items);
    }
  }

  let query = supabase
    .from("items")
    .select(ITEM_COLUMNS)
    .neq("status", "hidden")
    .order("created_at", { ascending: false })
    // "Ready" here drops items with a line after the read, so read extra rows first: with search words
    // every match up to the map's cap (MAP_POINTS_LIMIT), so the list and the map agree.
    .limit(opts.ready ? (pattern ? READY_SEARCH_READ : limit * 3) : limit);
  if (category) query = query.eq("category", category);
  if (opts.free) query = query.eq("is_free", true);
  if (opts.ready) query = query.eq("status", "available");
  if (pattern) query = query.or(`title.ilike.${pattern},description.ilike.${pattern},city.ilike.${pattern}`);
  const { data, error } = await query;
  if (error) throw error;
  const items = await withQueueLengths((data as ItemRow[]).map(normaliseItem));
  return opts.ready ? items.filter((i) => i.queue_length === 0).slice(0, limit) : items;
}

/** Public items by id, in the order given (hidden and unknown ones left out). For the map-area list (lib/data/browse.ts). */
export async function listItemsByIds(ids: string[]): Promise<ItemWithQueue[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("items");
  const wanted = ids.filter(isUuid);
  if (wanted.length === 0) return [];
  const supabase = createPublicClient();
  const rows: ItemRow[] = [];
  // Long id lists go in batches, so the request URL stays short.
  for (let i = 0; i < wanted.length; i += QUEUE_BATCH) {
    const { data, error } = await supabase.from("items").select(ITEM_COLUMNS).in("id", wanted.slice(i, i + QUEUE_BATCH)).neq("status", "hidden");
    if (error) throw error;
    rows.push(...((data ?? []) as ItemRow[]));
  }
  const order = new Map(wanted.map((id, n) => [id, n]));
  const items = rows.map(normaliseItem).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return withQueueLengths(items);
}

export async function getItem(id: string): Promise<ItemWithQueue | null> {
  "use cache";
  if (!isUuid(id)) return null;
  cacheLife("minutes");
  cacheTag("items", `item:${id}`);
  const { data, error } = await createPublicClient()
    .from("items")
    .select(ITEM_COLUMNS)
    .eq("id", id)
    .neq("status", "hidden")
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const [withQueue] = await withQueueLengths([normaliseItem(data as ItemRow)]);
  return withQueue;
}

/**
 * The return time of the item's open loan (approved or handed off), public
 * and without names (item_return_time, supabase/16). null: nothing is out.
 * The loan actions updateTag("item:<id>") whenever it changes. A failed read
 * throws, so it is never stored as "nothing is out"; callers that can do
 * without it catch outside.
 */
export async function itemReturnTime(itemId: string): Promise<{ due_at: string | null; agreed: boolean } | null> {
  "use cache";
  if (!isUuid(itemId)) return null;
  cacheLife("minutes");
  cacheTag("items", `item:${itemId}`);
  const { data, error } = await createPublicClient().rpc("item_return_time", { p_item: itemId });
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as { due_at?: string | null; agreed?: boolean } | null | undefined;
  return row ? { due_at: row.due_at ?? null, agreed: row.agreed === true } : null;
}

export async function itemsByOwner(ownerId: string): Promise<ItemWithQueue[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("items", `owner:${ownerId}`);
  const { data, error } = await createPublicClient()
    .from("items")
    .select(ITEM_COLUMNS)
    .eq("owner_id", ownerId)
    .neq("status", "hidden")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return withQueueLengths((data as ItemRow[]).map(normaliseItem));
}

export async function getProfile(id: string): Promise<Profile | null> {
  "use cache";
  if (!isUuid(id)) return null;
  cacheLife("minutes");
  cacheTag("profiles", `profile:${id}`);
  const { data, error } = await createPublicClient().from("profiles").select(PROFILE_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Profile | null) ?? null;
}

export async function getProfileStats(id: string): Promise<ProfileStats> {
  "use cache";
  cacheLife("minutes");
  cacheTag("profiles", `profile:${id}`);
  const { data, error } = await createPublicClient().rpc("profile_stats", { p_user: id });
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as Partial<ProfileStats> | undefined;
  return {
    items_listed: row?.items_listed ?? 0,
    loans_completed: row?.loans_completed ?? 0,
    loans_damaged: row?.loans_damaged ?? 0,
    borrowed_returned: row?.borrowed_returned ?? 0,
    // Not returned by profile_stats() yet; null renders as "not tracked yet".
    borrowed_damaged: typeof row?.borrowed_damaged === "number" ? row.borrowed_damaged : null,
  };
}

/**
 * profile_stats for a page that can do without it: null when the read fails, and the page leaves the
 * stats out instead of showing the error page. Caught here, outside the cached read: that read throws,
 * so a failure is never stored and the next visit asks again.
 */
export function profileStatsOrNull(id: string): Promise<ProfileStats | null> {
  return getProfileStats(id).catch(() => null);
}

/** Home page trust strip: real counts from public data. */
export async function getCommunityCounts() {
  "use cache";
  cacheLife("hours");
  cacheTag("items", "profiles");
  const supabase = createPublicClient();
  const [items, members] = await Promise.all([
    supabase.from("items").select("id", { head: true, count: "exact" }).neq("status", "hidden"),
    supabase.from("profiles").select("id", { head: true, count: "exact" }),
  ]);
  if (items.error) throw items.error;
  if (members.error) throw members.error;
  return { items: items.count ?? 0, members: members.count ?? 0 };
}

/** Public URL for a photo stored in the item-photos bucket. */
export function photoUrl(path: string) {
  return createPublicClient().storage.from("item-photos").getPublicUrl(path).data.publicUrl;
}
