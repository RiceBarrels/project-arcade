// Validation and copy shared by the listing form (components/list-form.tsx)
// and its Server Actions (./actions.ts). Columns mirror public.items in
// supabase/01-schema.sql. The meeting address (supabase/23) is not an items
// column: it goes to set_item_location (./location.ts), which also sets the
// public area label (items.city) and cell. Errors are English source strings
// (msg): translate where shown, t(error).

import { msg } from "@/i18n/msg";
import { CONDITION_LABEL, getCategory, type Condition } from "@/lib/domain";
import { AREA_LABEL_MAX } from "@/lib/geocode/area-label";
import { cleanText } from "@/lib/geocode/text";
import { cleanAddress, parseCell, type Cell } from "@/lib/location";
import { ADDRESS_REQUIRED } from "./address-copy";
import type { createClient } from "@/lib/supabase/server";

export type ListingField = "title" | "category" | "condition" | "photos" | "fee" | "damage" | "address" | "safety";
export type ListingErrors = Partial<Record<ListingField, string>>;

export interface ListingValues {
  title: string;
  category: string;
  condition: Condition;
  description: string | null;
  is_free: boolean;
  fee_amount: number | null;
  fee_period: "day" | "week" | "loan" | null;
  damage_price: number;
  damage_waived: boolean;
  safety_ack: true;
}

/**
 * The meeting address as posted: the text, the point the form found for it (at most 6 decimals, as
 * given), the wider-area choice, and the area name the browser found for a public cell (or null).
 */
export type ListingLocation = { address: string; lat: number; lng: number; wide: boolean; area: PostedArea | null };

/** An area name from the browser (lib/geocode/browser.ts) and the cell it names. */
export type PostedArea = { label: string; cell: Cell };

/**
 * The browser's area name, taken as the person's own input (the server can't tell where it came from):
 * one line of plain text, at most AREA_LABEL_MAX characters, no angle brackets, and the cell it names
 * ("lat,lng,step", a real public cell). null when missing or unusable: the server names the area itself.
 * ./location.ts uses it only for a cell the server works out to be the same.
 */
export function parseArea(label: unknown, cell: unknown): PostedArea | null {
  if (typeof label !== "string" || typeof cell !== "string" || label.length > 4 * AREA_LABEL_MAX) return null;
  const name = cleanText(label, 4 * AREA_LABEL_MAX);
  if (!name || name.length > AREA_LABEL_MAX || /[<>]/.test(name)) return null;
  // Exactly as the form writes it: "lat,lng,step", plain decimals.
  const parts = cell.split(",");
  if (parts.length !== 3 || !parts.every((p) => /^-?\d{1,3}(\.\d{1,2})?$/.test(p))) return null;
  const at = parseCell(parts[0], parts[1], Number(parts[2]));
  return at ? { label: name, cell: at } : null;
}

export const LISTING_FIELD_ERRORS: Record<ListingField, string> = {
  title: msg("Please add a title."),
  category: msg("Please pick a category."),
  condition: msg("Please pick a condition."),
  photos: msg("Please add at least one photo."),
  fee: msg("Please enter the fee, or switch to Free."),
  damage: msg("Please enter a damage price, even a small one. Or tick “No charge if damaged”."),
  address: ADDRESS_REQUIRED,
  safety: msg("Please confirm to continue."),
};

export const LISTING_ERROR = msg("Couldn't publish your listing. Please try again.");
// The address service (lib/geocode): the same messages as the address field's.
export { ADDRESS_RATE, ADDRESS_UNAVAILABLE } from "./address-copy";
/** No place name at all for the spot, neither its area nor the wider one (open water, remote coasts): docs/copy-en.md 37. */
export const ADDRESS_NO_NAME = msg("We couldn't find a place name for this spot. Move the map so the pin is nearer a street or town, then try again.");
export const EDIT_ERROR = msg("Couldn't save your changes. Please try again.");
export const PHOTOS_TOO_MANY = msg("You can add up to 8 photos. Please choose fewer.");
export const STATUS_LOCKED = msg("This item is out on loan, so you can't take it down until the loan is finished. You can still change the other details.");
export const DISCARD_ERROR = msg("Couldn't delete the listing. Please try again.");
// Limits from supabase/11 (items_guard).
export const LISTING_RATE = msg("You've added a lot of listings in the last hour. Please try again later.");
export const LISTING_TOTAL = msg("You've reached 60 listings. Delete one first.");
export const LISTING_ACTIVE = msg("You can have up to 25 active listings. Take one down first.");

/** Copy for an items_guard refusal, or the generic error. */
export function listingRefusal(message: string | undefined) {
  if (message?.includes("item_rate_limited")) return LISTING_RATE;
  if (message?.includes("item_limit_total")) return LISTING_TOTAL;
  if (message?.includes("item_limit_active")) return LISTING_ACTIVE;
  return LISTING_ERROR;
}

/** items.photos holds at most 8 paths (supabase/01-schema.sql). */
export const MAX_PHOTOS = 8;

/** numeric(10,2) in the database. */
const MAX_AMOUNT = 99_999_999.99;
const FEE_PERIODS = ["day", "week", "loan"] as const;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** A coordinate as the form posts it: up to 6 decimals and within ±limit; the value as given (never rounded), or null. */
function coord(v: unknown, limit: number): number | null {
  const raw = typeof v === "number" ? String(v) : text(v);
  if (!/^-?\d{1,3}(\.\d{1,6})?$/.test(raw)) return null;
  const n = Number(raw);
  return Math.abs(n) <= limit ? n : null;
}

/** An amount of at least 0.01 once rounded to cents (so "0.004" is refused, not stored as 0), or null. */
function amount(v: unknown): number | null {
  const raw = text(v);
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n > MAX_AMOUNT) return null;
  const cents = Math.round(n * 100) / 100;
  return cents >= 0.01 ? cents : null;
}

/**
 * Validates raw form values (strings and booleans) into an items row.
 * `photoCount` is how many photos come with it: a listing needs 1 to 8.
 */
export function validateListing(
  raw: Record<string, unknown>,
  photoCount: unknown,
): { values: ListingValues; location: ListingLocation | null; errors: ListingErrors } {
  const errors: ListingErrors = {};
  const title = text(raw.title).slice(0, 120);
  if (!title) errors.title = LISTING_FIELD_ERRORS.title;
  const category = text(raw.category);
  if (!getCategory(category)) errors.category = LISTING_FIELD_ERRORS.category;
  const condition = text(raw.condition) as Condition;
  if (!Object.hasOwn(CONDITION_LABEL, condition)) errors.condition = LISTING_FIELD_ERRORS.condition;
  if (typeof photoCount !== "number" || !Number.isInteger(photoCount) || photoCount < 1 || photoCount > MAX_PHOTOS) {
    errors.photos = LISTING_FIELD_ERRORS.photos;
  }

  const is_free = raw.pricing !== "fee";
  const fee_amount = is_free ? null : amount(raw.fee_amount);
  const fee_period = is_free ? null : (FEE_PERIODS.find((p) => p === raw.fee_period) ?? null);
  if (!is_free && (fee_amount === null || fee_period === null)) errors.fee = LISTING_FIELD_ERRORS.fee;

  // damage_price is a required answer: a positive amount, or the explicit
  // "No charge if damaged" (damage_waived, stored as 0). Never silently empty.
  const damage_waived = raw.damage_waived === true;
  const damage = damage_waived ? 0 : amount(raw.damage_price);
  if (damage === null) errors.damage = LISTING_FIELD_ERRORS.damage;

  // A meeting address needs the point the form found for it (the server never guesses one).
  const address = cleanAddress(raw.address);
  const lat = coord(raw.lat, 90);
  const lng = coord(raw.lng, 180);
  const location =
    address && lat !== null && lng !== null
      ? { address, lat, lng, wide: raw.wide === true || raw.wide === "on", area: parseArea(raw.area_label, raw.area_cell) }
      : null;
  if (!location) errors.address = LISTING_FIELD_ERRORS.address;

  if (raw.safety_ack !== true) errors.safety = LISTING_FIELD_ERRORS.safety;

  const description = text(raw.description).slice(0, 2000) || null;
  return {
    values: {
      title,
      category,
      condition,
      description,
      is_free,
      fee_amount,
      fee_period,
      damage_price: damage ?? 0,
      damage_waived,
      safety_ack: true,
    },
    location,
    errors,
  };
}

export const PHOTO_LIMIT = msg("You've reached the limit for photos. Delete a listing you no longer need, then try again.");

/** item-photos path for one uploaded photo: <uid>/<item_id>/<name> (supabase/03-storage.sql). */
export const PHOTO_PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\/[A-Za-z0-9_-]{1,40}\.jpg$/;

/**
 * A photo of this listing in the form the app uploads it: in its own folder
 * (<uid>/<itemId>/) and matching PHOTO_PATH. The one test the Server Actions
 * accept a path with, and the edit form keeps an old photo with.
 */
export const isListingPhoto = (path: unknown, uid: string, itemId: string): path is string =>
  typeof path === "string" && path.startsWith(`${uid}/${itemId}/`) && PHOTO_PATH.test(path);

/** The database refused a photo path (invalid_photo_path, supabase/11). */
export const PHOTO_SAVE_ERROR = msg("Couldn't save your photos. Please choose them again.");

/**
 * The form field (and the form's own message) for a database refusal of a
 * rule the form checks too (supabase/11), or null. A foreign-key error
 * (23503) names its constraint and column, so a category that isn't allowed
 * is told apart from any other link.
 */
export function listingFieldRefusal(error: { code?: string; message?: string; details?: string | null }): ListingErrors | null {
  const m = `${error.message ?? ""} ${error.details ?? ""}`;
  if (error.code === "23503") {
    if (m.includes("items_category_fk") || m.includes("(category)")) return { category: LISTING_FIELD_ERRORS.category };
    return null;
  }
  if (m.includes("items_category_allowed")) return { category: LISTING_FIELD_ERRORS.category };
  if (m.includes("items_damage_price_required")) return { damage: LISTING_FIELD_ERRORS.damage };
  if (m.includes("items_fee_positive")) return { fee: LISTING_FIELD_ERRORS.fee };
  if (m.includes("items_available_needs_photo")) return { photos: LISTING_FIELD_ERRORS.photos };
  if (m.includes("invalid_photo_path")) return { photos: PHOTO_SAVE_ERROR };
  return null;
}

type Supabase = Awaited<ReturnType<typeof createClient>>;

/**
 * For Server Actions (pass their Supabase client). Removes
 * item-photos/<uid>/<itemId>/: every file listed there, plus `known` paths.
 * Deleting a listing doesn't touch Storage, and leftover files count against
 * the 150-file cap (supabase/12). Listing needs 12's select policy; before it,
 * only the known paths can be tried. Best effort: true when nothing failed.
 */
export async function removeItemPhotos(supabase: Supabase, uid: string, itemId: string, known: string[] = []) {
  const storage = supabase.storage.from("item-photos");
  const folder = `${uid}/${itemId}`;
  const { data } = await storage.list(folder, { limit: 100 });
  const listed = (data ?? []).filter((f) => f.id !== null).map((f) => `${folder}/${f.name}`);
  const files = [...new Set([...listed, ...known.filter((p) => p.startsWith(`${folder}/`))])];
  if (files.length === 0) return true;
  const { error } = await storage.remove(files);
  return !error;
}
