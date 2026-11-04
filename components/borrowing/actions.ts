"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { isUuid, WRITES_ENABLED } from "@/lib/domain";
import { getCurrentUser } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import {
  ALREADY_ASKED,
  ALREADY_QUEUED,
  DAMAGE_NOTE_MIN,
  DAMAGE_NOTE_SHORT,
  DAMAGE_PRICE_CHANGED,
  DAMAGE_TOO_SOON,
  dueAtRefusal,
  NOT_AVAILABLE,
  QUEUE_ERROR,
  QUEUE_FIRST,
  QUEUE_LIMIT,
  REQUEST_ERROR,
  SAVE_ERROR,
  TOO_MANY_REQUESTS,
  TOO_OFTEN,
} from "./shared";

// Borrowing write paths: request an item or join its queue (item page), claim /
// pass / leave / dismiss (queue page), and the lender's return check (profile).
// Server Actions are public endpoints: each re-reads the session and never takes
// a user id from the client. RLS and the triggers in supabase/01, 05 and 06 are
// the real rules (18+, damage-price snapshot, no queue jumping, legal loan
// transitions); these only translate their refusals into copy. Errors are
// English source strings (msg) that the client translates.

export type ActionResult = { ok: true } | { ok: false; error: string };

const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
function signIn(l: Locale, back: string): never {
  redirect(`${localePath("/login", l)}?next=${encodeURIComponent(localePath(back, l))}`);
}

/**
 * Request the item now, or join its queue. Both need the three confirmations
 * from the form; "I'm 18 or older" is stored on the profile first, since
 * loans_before_insert refuses borrowers without it. A request also carries the
 * damage price and "no charge" flag the borrower confirmed (`damagePrice`,
 * `damageWaived`): they are checked against the item as it is now, and sent
 * with the insert, where supabase/17 checks them again under a row lock. So a
 * loan never records a price the borrower didn't see. The request carries no
 * return time: the lender proposes one when approving (supabase/16 refuses a
 * time sent with the insert).
 */
export async function requestItem(
  input: {
    itemId: unknown;
    mode: unknown;
    ackDamage: unknown;
    ackSafety: unknown;
    adult: unknown;
    damagePrice?: unknown;
    damageWaived?: unknown;
  },
  locale?: unknown,
): Promise<ActionResult> {
  const { itemId, mode } = input;
  if (!WRITES_ENABLED || typeof itemId !== "string" || !isUuid(itemId) || (mode !== "request" && mode !== "queue")) {
    return { ok: false, error: REQUEST_ERROR };
  }
  if (input.ackDamage !== true || input.ackSafety !== true || input.adult !== true) return { ok: false, error: REQUEST_ERROR };
  const shownPrice = input.damagePrice;
  const shownWaived = input.damageWaived;
  if (
    mode === "request" &&
    (typeof shownPrice !== "number" || !Number.isFinite(shownPrice) || shownPrice < 0 || typeof shownWaived !== "boolean")
  ) {
    return { ok: false, error: REQUEST_ERROR };
  }
  const l = toLocale(locale);
  const user = await getCurrentUser();
  if (!user) signIn(l, `/item/${itemId}`);

  const supabase = await createClient();
  if (!user.over_18_confirmed) {
    const { error } = await supabase.from("profiles").update({ over_18_confirmed: true }).eq("id", user.id);
    if (error) return { ok: false, error: REQUEST_ERROR };
    updateTag(`profile:${user.id}`);
  }

  if (mode === "request") {
    // The friendly first check: the item as it is now (supabase/17 is the authority).
    const { data: item, error: readError } = await supabase
      .from("items")
      .select("damage_price, damage_waived")
      .eq("id", itemId)
      .maybeSingle<{ damage_price: number | string; damage_waived: boolean }>();
    if (readError) return { ok: false, error: REQUEST_ERROR };
    if (!item) return { ok: false, error: NOT_AVAILABLE };
    if (Number(item.damage_price) !== shownPrice || item.damage_waived !== shownWaived) return { ok: false, error: DAMAGE_PRICE_CHANGED };
  }

  const { error } =
    mode === "request"
      ? await supabase.from("loans").insert({
          item_id: itemId,
          borrower_id: user.id,
          borrower_ack_damage_price: true,
          // What the borrower confirmed (before supabase/17, loans_before_insert overwrites them with the item's values).
          damage_price: shownPrice as number,
          damage_waived: shownWaived as boolean,
        })
      : await supabase.from("queue_entries").insert({ item_id: itemId, user_id: user.id, status: "waiting" });
  if (error) {
    const m = error.message ?? "";
    if (m.includes("damage_price_changed")) return { ok: false, error: DAMAGE_PRICE_CHANGED };
    if (error.code === "23505") return { ok: false, error: mode === "request" ? ALREADY_ASKED : ALREADY_QUEUED };
    const due = dueAtRefusal(m);
    if (due) return { ok: false, error: due };
    if (m.includes("has a queue")) return { ok: false, error: QUEUE_FIRST };
    if (m.includes("not available")) return { ok: false, error: NOT_AVAILABLE };
    // Limits from supabase/13 and 14.
    if (m.includes("too_many_open_requests")) return { ok: false, error: TOO_MANY_REQUESTS };
    if (m.includes("too_many_requests_for_item")) return { ok: false, error: TOO_OFTEN };
    if (m.includes("queue_limit_reached")) return { ok: false, error: QUEUE_LIMIT };
    return { ok: false, error: REQUEST_ERROR };
  }
  updateTag("items");
  updateTag(`item:${itemId}`);
  return { ok: true };
}

/** The borrower withdraws a request, or cancels after approval (before the handoff). */
export async function cancelMyRequest(loanId: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof loanId !== "string" || !isUuid(loanId)) return { ok: false, error: SAVE_ERROR };
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale), "/profile");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("loans")
    .update({ status: "cancelled" })
    .eq("id", loanId)
    .eq("borrower_id", user.id)
    .in("status", ["requested", "approved"])
    .select("item_id");
  if (error || !data?.length) return { ok: false, error: SAVE_ERROR };
  const itemId = (data[0] as { item_id: string | null }).item_id;
  // An approved loan had marked the item on loan; cancelling frees it (loans_after_change).
  updateTag("items");
  if (itemId) updateTag(`item:${itemId}`);
  return { ok: true };
}

/**
 * The lender's "Share updated address" (supabase/23, share_meeting_place):
 * copies the listing's current meeting address into the loan's shared copy,
 * while the loan is approved or handed off. The database checks that the
 * caller is the lender, that the loan is open and that the listing has an
 * address (meeting_not_lender, meeting_not_open, meeting_place_missing).
 * The thread is read per request, so a refresh shows the new address.
 */
export async function shareMeetingPlace(loanId: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof loanId !== "string" || !isUuid(loanId)) return { ok: false, error: SAVE_ERROR };
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale), `/messages/${loanId}`);
  const supabase = await createClient();
  const { error } = await supabase.rpc("share_meeting_place", { p_loan: loanId });
  return error ? { ok: false, error: SAVE_ERROR } : { ok: true };
}

/** Pass on an offer, leave a line (both: -> cancelled, which offers it onward), or clear an expired row. */
export async function updateQueueEntry(entryId: unknown, action: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof entryId !== "string" || !isUuid(entryId) || !["pass", "leave", "dismiss"].includes(action as string)) {
    return { ok: false, error: QUEUE_ERROR };
  }
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale), "/queue");

  const supabase = await createClient();
  const own = supabase.from("queue_entries");
  const { data, error } =
    action === "dismiss"
      ? await own.delete().eq("id", entryId).eq("user_id", user.id).eq("status", "expired").select("item_id")
      : await own
          .update({ status: "cancelled" })
          .eq("id", entryId)
          .eq("user_id", user.id)
          .eq("status", action === "pass" ? "offered" : "waiting")
          .select("item_id");
  if (error || !data?.length) return { ok: false, error: QUEUE_ERROR };
  updateTag("items");
  updateTag(`item:${(data[0] as { item_id: string }).item_id}`);
  return { ok: true };
}

/** Characters as Postgres counts them (char_length: code points, not UTF-16 units). */
const chars = (s: string) => Array.from(s);

/** Lender closes a handed-off loan: returned OK, or damaged with a note of at least 10 characters (supabase/13). */
export async function closeLoan(loanId: unknown, outcome: unknown, note: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof loanId !== "string" || !isUuid(loanId) || (outcome !== "returned" && outcome !== "damaged")) {
    return { ok: false, error: SAVE_ERROR };
  }
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale), "/profile");

  // Counted and cut in code points, as the database checks them (char_length <= 1000, at least 10 after trimming).
  const damage_note = outcome === "damaged" && typeof note === "string" ? chars(note.trim()).slice(0, 1000).join("") || null : null;
  if (outcome === "damaged" && chars(damage_note ?? "").length < DAMAGE_NOTE_MIN) return { ok: false, error: DAMAGE_NOTE_SHORT };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("loans")
    .update({ status: outcome, ...(damage_note ? { damage_note } : {}) })
    .eq("id", loanId)
    .eq("lender_id", user.id)
    .eq("status", "handed_off")
    .select("item_id, borrower_id");
  if (error?.message?.includes("damage_too_soon")) return { ok: false, error: DAMAGE_TOO_SOON };
  if (error?.message?.includes("damage_note_required")) return { ok: false, error: DAMAGE_NOTE_SHORT };
  if (error || !data?.length) return { ok: false, error: SAVE_ERROR };
  const row = data[0] as { item_id: string | null; borrower_id: string | null };
  // Item status (available / hidden after damage) and both people's counts change.
  updateTag("items");
  if (row.item_id) updateTag(`item:${row.item_id}`);
  updateTag(`owner:${user.id}`);
  updateTag(`profile:${user.id}`);
  if (row.borrower_id) updateTag(`profile:${row.borrower_id}`);
  return { ok: true };
}
