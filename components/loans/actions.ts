"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { isUuid, WRITES_ENABLED } from "@/lib/domain";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import {
  ACTIVE_LIMIT,
  DELETE_BLOCKED,
  DELETE_LISTING_ERROR,
  ITEM_OUT,
  NO_PHOTOS_RELIST,
  SAVE_ERROR,
} from "@/components/borrowing/shared";
import type { ActionResult } from "@/components/borrowing/actions";
import { removeItemPhotos } from "@/components/listing/shared";

// The owner manages their own listings (/lending): take one down, relist it,
// delete it. Loan steps moved to the chat's cards (components/messages/
// actions.ts, cardAction). Server Actions are public endpoints, so each
// re-reads the session and only touches the caller's own rows; the triggers
// (supabase/11) hold the rules and these translate their refusals into copy
// (English source strings, msg).

const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
function signIn(l: Locale): never {
  redirect(`${localePath("/login", l)}?next=${encodeURIComponent(localePath("/profile", l))}`);
}

/**
 * Take a listing down (available -> hidden) or relist it (hidden -> available),
 * the owner's only status moves (11). Only a listing with photos is relisted: a
 * hidden one without photos may be a draft whose uploads failed.
 */
export async function setListingStatus(itemId: unknown, to: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof itemId !== "string" || !isUuid(itemId) || (to !== "hidden" && to !== "available")) {
    return { ok: false, error: SAVE_ERROR };
  }
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: SAVE_ERROR };
  if (!user) signIn(toLocale(locale));

  const supabase = await createClient();
  if (to === "available") {
    const { data: row, error: readError } = await supabase
      .from("items")
      .select("photos")
      .eq("id", itemId)
      .eq("owner_id", user.id)
      .maybeSingle<{ photos: string[] | null }>();
    // A failed read is not "no photos": say it didn't work instead.
    if (readError) return { ok: false, error: SAVE_ERROR };
    if (!row?.photos?.length) return { ok: false, error: NO_PHOTOS_RELIST };
  }
  const { data, error } = await supabase
    .from("items")
    .update({ status: to })
    .eq("id", itemId)
    .eq("owner_id", user.id)
    .eq("status", to === "hidden" ? "available" : "hidden")
    .select("id");
  if (error) {
    if (error.message?.includes("item_has_open_loan")) return { ok: false, error: ITEM_OUT };
    if (error.message?.includes("item_limit_active")) return { ok: false, error: ACTIVE_LIMIT };
    return { ok: false, error: SAVE_ERROR };
  }
  if (!data?.length) return { ok: false, error: SAVE_ERROR };
  updateTag("items");
  updateTag(`item:${itemId}`);
  updateTag(`owner:${user.id}`);
  updateTag(`profile:${user.id}`);
  return { ok: true };
}

/**
 * Deletes a listing and its photos. Refused while a request, approval or
 * handoff is open (the item_has_open_loan guard in 11 says the same).
 */
export async function deleteListing(itemId: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof itemId !== "string" || !isUuid(itemId)) return { ok: false, error: DELETE_LISTING_ERROR };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: DELETE_LISTING_ERROR };
  if (!user) signIn(toLocale(locale));

  const supabase = await createClient();
  const [item, open] = await Promise.all([
    supabase.from("items").select("photos").eq("id", itemId).eq("owner_id", user.id).maybeSingle<{ photos: string[] | null }>(),
    supabase
      .from("loans")
      .select("id")
      .eq("item_id", itemId)
      .eq("lender_id", user.id)
      .in("status", ["requested", "approved", "handed_off"])
      .limit(1),
  ]);
  if (item.error || !item.data || open.error) return { ok: false, error: DELETE_LISTING_ERROR };
  if (open.data?.length) return { ok: false, error: DELETE_BLOCKED };

  // The row first: if the database refuses (items_before_delete, supabase/11),
  // nothing else has happened yet.
  const { data, error } = await supabase.from("items").delete().eq("id", itemId).eq("owner_id", user.id).select("id");
  if (error) return { ok: false, error: error.message?.includes("item_has_open_loan") ? DELETE_BLOCKED : DELETE_LISTING_ERROR };
  if (!data?.length) return { ok: false, error: DELETE_LISTING_ERROR };

  // Then its photos (deleting the row doesn't touch Storage). Needs the select
  // policy from supabase/12 to list the folder; before that only the stored
  // paths are tried. A file left behind is unlinked (random names).
  await removeItemPhotos(supabase, user.id, itemId, item.data.photos ?? []);
  updateTag("items");
  updateTag(`item:${itemId}`);
  updateTag(`owner:${user.id}`);
  updateTag(`profile:${user.id}`);
  return { ok: true };
}
