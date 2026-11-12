"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { isUuid, WRITES_ENABLED } from "@/lib/domain";
import { parseCell } from "@/lib/location";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { ITEM_OUT } from "@/components/borrowing/shared";
import { place, saveLocation, type StoredArea } from "./location";
import {
  DISCARD_ERROR,
  EDIT_ERROR,
  isListingPhoto,
  LISTING_ACTIVE,
  LISTING_ERROR,
  LISTING_FIELD_ERRORS,
  listingFieldRefusal,
  listingRefusal,
  MAX_PHOTOS,
  removeItemPhotos,
  validateListing,
  type ListingErrors,
  type ListingLocation,
} from "./shared";

// Write paths for /lending/new and the edit page (/item/<id>/edit). Server Actions are public endpoints, so each one
// re-reads the session and re-validates; RLS (items_insert/update/delete:
// owner_id = auth.uid()) is the backstop. Photos don't pass through here:
// the browser uploads them straight to Storage (a Server Action body is
// capped at 1 MB), under item-photos/<uid>/<item_id>/.
// Every listing has 1 to 8 photos. It is created hidden, and only becomes
// visible in finishListing once its photos are attached, so nobody sees a
// half-finished listing.
// createListing and finishListing can be sent again after their answer was
// lost (the browser keeps the id it picked): neither makes a second row, and
// a listing that already went up counts as done.

/** autoWide: no neighbourhood or town name was found, so the listing shows the wider area (the form says so). */
export type CreateResult = { ok: true; id: string; uid: string; autoWide?: boolean } | { ok: false; error: string; fields?: ListingErrors };
export type StepResult = { ok: true } | { ok: false; error: string };

type Supabase = Awaited<ReturnType<typeof createClient>>;
type OwnItem = { photos: string[] | null; status: string; city: string; approx_lat: unknown; approx_lng: unknown; approx_step: unknown };

const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
const loginRedirect = (l: Locale) => `${localePath("/login", l)}?next=${encodeURIComponent(localePath("/lending/new", l))}`;

function refresh(uid: string, itemId: string) {
  updateTag("items");
  updateTag(`item:${itemId}`);
  updateTag(`owner:${uid}`);
  updateTag("profiles");
}

/** Active listings (available or on loan) one person can have: supabase/11's item_limit_active. */
const ACTIVE_CAP = 25;

/** The caller's own items row (with its public area), or row null when there is none. */
async function readOwnItem(supabase: Supabase, itemId: string, uid: string) {
  const current = await supabase
    .from("items")
    .select("photos, status, city, approx_lat, approx_lng, approx_step")
    .eq("id", itemId)
    .eq("owner_id", uid)
    .maybeSingle();
  return { error: current.error, row: current.data as unknown as OwnItem | null };
}

/** The area stored now, for reusing its label when the new point lands in the same cell. */
function storedArea(row: OwnItem): StoredArea {
  const cell = parseCell(row.approx_lat, row.approx_lng, row.approx_step);
  return { approx: cell ? { lat: cell.lat, lng: cell.lng, step: cell.step } : null, city: row.city };
}

/** The meeting address stored for one of the caller's listings (item_locations: the owner's own rows only), or null. */
async function readOwnLocation(supabase: Supabase, itemId: string): Promise<ListingLocation | null | "error"> {
  const { data, error } = await supabase.from("item_locations").select("address, lat, lng, wide").eq("item_id", itemId).maybeSingle();
  if (error) return "error";
  const r = data as { address: string; lat: unknown; lng: unknown; wide: boolean } | null;
  return r ? { address: r.address, lat: Number(r.lat), lng: Number(r.lng), wide: r.wide, area: null } : null;
}

const normalAddress = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
const sameLocation = (a: ListingLocation, b: ListingLocation) =>
  normalAddress(a.address) === normalAddress(b.address) && a.lat === b.lat && a.lng === b.lng && a.wide === b.wide;

/**
 * Inserts the items row, hidden until finishListing attaches its photos. The
 * browser picks the id (once per listing, kept until this succeeds), so the
 * same publish sent again after its answer was lost finds the row the first
 * one made: that empty hidden draft of the caller's gets the values sent now,
 * instead of a second row being made.
 */
export async function createListing(itemId: unknown, input: unknown, photoCount: unknown, locale?: unknown): Promise<CreateResult> {
  if (!WRITES_ENABLED || typeof itemId !== "string" || !isUuid(itemId)) return { ok: false, error: LISTING_ERROR };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: LISTING_ERROR };
  if (!user) redirect(loginRedirect(toLocale(locale)));

  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const { values: row, location, errors } = validateListing(raw, photoCount);
  if (Object.keys(errors).length > 0 || !location) return { ok: false, error: LISTING_ERROR, fields: errors };

  // Photo paths are built from this id and must be lowercase (PHOTO_PATH).
  const id = itemId.toLowerCase();
  const supabase = await createClient();
  const before = await readOwnItem(supabase, id, user.id);
  if (before.error) return { ok: false, error: LISTING_ERROR };
  const prev = before.row;
  // Only an empty hidden draft is taken over; any other row with this id is refused.
  if (prev && (prev.status !== "hidden" || (prev.photos ?? []).length > 0)) return { ok: false, error: LISTING_ERROR };

  // The active-listings cap (supabase/11, item_limit_active) is checked again by
  // the database when finishListing publishes; asking here first means nobody at
  // the cap makes a draft and uploads photos only to be refused at the end.
  const active = await supabase
    .from("items")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", user.id)
    .in("status", ["available", "on_loan"]);
  if (active.error) return { ok: false, error: LISTING_ERROR };
  if ((active.count ?? 0) >= ACTIVE_CAP) return { ok: false, error: LISTING_ACTIVE };

  // The public area and its label come first: if no label can be made, nothing is saved.
  const placed = await place(supabase, user.id, location);
  if (!placed.ok) return placed;
  const { data, error } = prev
    ? await supabase.from("items").update({ ...row, city: placed.area }).eq("id", id).eq("owner_id", user.id).eq("status", "hidden").select("id")
    : await supabase
        .from("items")
        .insert({ ...row, city: placed.area, id, owner_id: user.id, photos: [], status: "hidden" })
        .select("id");
  if (error) {
    // The first, unanswered attempt committed while this one ran (same id, items_pkey): if that row is
    // the caller's empty hidden draft, this publish already has its row.
    if (!prev && error.code === "23505") {
      const again = await readOwnItem(supabase, id, user.id);
      if (!again.error && again.row && again.row.status === "hidden" && (again.row.photos ?? []).length === 0) {
        // That row gets this publish's meeting address too (the first attempt may have stopped before it).
        const saved = await saveLocation(supabase, user.id, id, location, placed);
        return saved.ok ? { ok: true, id, uid: user.id, autoWide: saved.autoWide } : saved;
      }
    }
    // Rules the database holds too (supabase/11): the field gets the same message as the form's check.
    const fields = listingFieldRefusal(error);
    return fields ? { ok: false, error: LISTING_ERROR, fields } : { ok: false, error: listingRefusal(error.message) };
  }
  if (!data?.length) return { ok: false, error: LISTING_ERROR };

  // The address, its point and the label together (set_item_location). If that fails, the draft goes
  // (it has no photos yet), as after a failed photo step.
  const saved = await saveLocation(supabase, user.id, id, location, placed);
  if (!saved.ok) {
    await supabase.from("items").delete().eq("id", id).eq("owner_id", user.id).eq("status", "hidden");
    return saved;
  }
  return { ok: true, id, uid: user.id, autoWide: saved.autoWide };
}

/** Attaches the uploaded photo paths and makes the listing visible. */
export async function finishListing(itemId: unknown, paths: unknown, locale?: unknown): Promise<StepResult> {
  if (!WRITES_ENABLED || typeof itemId !== "string" || !isUuid(itemId)) return { ok: false, error: LISTING_ERROR };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: LISTING_ERROR };
  if (!user) redirect(loginRedirect(toLocale(locale)));

  if (
    !Array.isArray(paths) ||
    paths.length < 1 ||
    paths.length > MAX_PHOTOS ||
    !paths.every((p) => isListingPhoto(p, user.id, itemId))
  ) {
    return { ok: false, error: LISTING_ERROR };
  }

  const supabase = await createClient();
  // Never visible without its meeting address (createListing saves it before the photos go up).
  const located = await supabase.from("item_locations").select("item_id").eq("item_id", itemId).maybeSingle();
  if (located.error) return { ok: false, error: LISTING_ERROR };
  if (!located.data) return { ok: false, error: LISTING_FIELD_ERRORS.address };
  const { data, error } = await supabase
    .from("items")
    .update({ photos: paths, status: "available" })
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .eq("status", "hidden")
    .select("id");
  if (error) return { ok: false, error: listingRefusal(error.message) };
  if (!data?.length) {
    // Nothing hidden to update: done already if this was sent again after its
    // answer was lost, that is the caller's listing is up with these photos.
    const { row } = await readOwnItem(supabase, itemId, user.id);
    const photos = row?.photos ?? [];
    if (!row || row.status === "hidden" || !paths.every((p) => photos.includes(p))) return { ok: false, error: LISTING_ERROR };
  }

  refresh(user.id, itemId);
  return { ok: true };
}

/**
 * Deletes a listing that never went public (its photos failed to upload),
 * then removes the photos that did upload (exactly the paths given, all under
 * this item's folder). Only hidden listings without an open loan, so this
 * can't take down a live one; the row goes first, so a refused delete leaves
 * its photos alone.
 */
export async function discardListing(itemId: unknown, paths: unknown, locale?: unknown): Promise<StepResult> {
  if (!WRITES_ENABLED || typeof itemId !== "string" || !isUuid(itemId)) return { ok: false, error: DISCARD_ERROR };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: DISCARD_ERROR };
  if (!user) redirect(loginRedirect(toLocale(locale)));

  const supabase = await createClient();
  const open = await supabase
    .from("loans")
    .select("id")
    .eq("item_id", itemId)
    .eq("lender_id", user.id)
    .in("status", ["requested", "approved", "handed_off"])
    .limit(1);
  if (open.error || open.data?.length) return { ok: false, error: DISCARD_ERROR };

  const { data, error } = await supabase
    .from("items")
    .delete()
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .eq("status", "hidden")
    .select("id");
  if (error) return { ok: false, error: DISCARD_ERROR };
  if (!data?.length) {
    // Nothing deleted: either an earlier discard already did it (its answer was lost), or the row is
    // live or someone else's. Only "no row of the caller's at all" counts as already discarded.
    const left = await readOwnItem(supabase, itemId, user.id);
    if (left.error || left.row) return { ok: false, error: DISCARD_ERROR };
  }

  const files = Array.isArray(paths) ? paths.filter((p): p is string => isListingPhoto(p, user.id, itemId)).slice(0, MAX_PHOTOS) : [];
  // The whole item folder (supabase/12 lets the owner list it), so uploads whose
  // answer was lost go too, not only the paths the browser still knew. Best effort:
  // a file left behind is unlinked and named by random ids.
  await removeItemPhotos(supabase, user.id, itemId, files);
  return { ok: true };
}

/**
 * Saves an edit of the caller's own listing in one update: the fields
 * (validated like a new listing), its photos (1 to 8 paths in its own folder:
 * kept ones plus any the browser just uploaded) and, when it changes, its
 * status (available <-> hidden only; "on loan" follows the loan, supabase/11).
 * Photos that are no longer used are removed from Storage afterwards.
 */
export async function updateListing(itemId: unknown, input: unknown, paths: unknown, status: unknown, locale?: unknown): Promise<CreateResult> {
  if (!WRITES_ENABLED || typeof itemId !== "string" || !isUuid(itemId)) return { ok: false, error: EDIT_ERROR };
  if (status !== undefined && status !== "available" && status !== "hidden") return { ok: false, error: EDIT_ERROR };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: EDIT_ERROR };
  if (!user) redirect(`${localePath("/login", toLocale(locale))}?next=${encodeURIComponent(localePath(`/item/${itemId}/edit`, toLocale(locale)))}`);

  const list = Array.isArray(paths) ? paths : [];
  const photos = list.filter((p): p is string => isListingPhoto(p, user.id, itemId));
  if (photos.length !== list.length || new Set(photos).size !== photos.length || photos.length > MAX_PHOTOS) {
    return { ok: false, error: EDIT_ERROR };
  }
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const { values: fields, location, errors } = validateListing(raw, photos.length);
  if (Object.keys(errors).length > 0 || !location) return { ok: false, error: EDIT_ERROR, fields: errors };

  const supabase = await createClient();
  const { error: readError, row } = await readOwnItem(supabase, itemId, user.id);
  if (readError || !row) return { ok: false, error: EDIT_ERROR };
  const statusChange = status !== undefined && status !== row.status;
  if (statusChange && row.status === "on_loan") return { ok: false, error: ITEM_OUT };

  // The meeting address first (set_item_location), only when it changed; then the fields. If the second
  // step fails, saving again finds the address already stored and only sends the fields.
  const stored = await readOwnLocation(supabase, itemId);
  if (stored === "error") return { ok: false, error: EDIT_ERROR };
  let autoWide = false;
  if (!stored || !sameLocation(stored, location)) {
    const saved = await saveLocation(supabase, user.id, itemId, location, null, storedArea(row));
    if (!saved.ok) return saved;
    autoWide = saved.autoWide;
    // The public area label and cell changed already (set_item_location): the cached cards, item page and
    // map catch up now, even if the field update below fails.
    refresh(user.id, itemId);
  }
  let update = supabase
    .from("items")
    .update({ ...fields, photos, ...(statusChange ? { status } : {}) })
    .eq("id", itemId)
    .eq("owner_id", user.id);
  // Status moves only from the status read above, so a loan starting meanwhile isn't overwritten.
  if (statusChange) update = update.eq("status", row.status);
  const { data, error } = await update.select("id");
  if (error) {
    const m = error.message ?? "";
    if (m.includes("item_has_open_loan") || m.includes("item_status_not_allowed")) return { ok: false, error: ITEM_OUT };
    // Rules the database holds too (supabase/11): the field gets the same message as the form's check.
    const refused = listingFieldRefusal(error);
    if (refused) return { ok: false, error: EDIT_ERROR, fields: refused };
    const refusal = listingRefusal(m);
    return { ok: false, error: refusal === LISTING_ERROR ? EDIT_ERROR : refusal };
  }
  if (!data?.length) return { ok: false, error: EDIT_ERROR };

  // Best effort, after the row: photos taken out of the listing.
  const used = new Set(photos);
  const gone = (row.photos ?? []).filter((p) => !used.has(p) && isListingPhoto(p, user.id, itemId));
  if (gone.length > 0) await supabase.storage.from("item-photos").remove(gone);
  refresh(user.id, itemId);
  updateTag(`profile:${user.id}`);
  return { ok: true, id: itemId, uid: user.id, autoWide };
}
