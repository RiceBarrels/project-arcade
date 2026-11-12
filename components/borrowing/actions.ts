"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { isUuid, WRITES_ENABLED } from "@/lib/domain";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { QUEUE_BLOCKED, REQUEST_BLOCKED, REQUEST_CAP, TOO_MANY_JOINS } from "@/lib/messages/errors";
import {
  ALREADY_ASKED,
  ALREADY_QUEUED,
  DAMAGE_PRICE_CHANGED,
  dueAtRefusal,
  NOT_AVAILABLE,
  QUEUE_ERROR,
  QUEUE_FIRST,
  QUEUE_LIMIT,
  REQUEST_ERROR,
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
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: REQUEST_ERROR };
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
    // supabase/26: a block either way (neutral), the daily limit on new chats, the queue-join limit.
    if (m.includes("request_unavailable")) return { ok: false, error: REQUEST_BLOCKED };
    if (m.includes("queue_unavailable")) return { ok: false, error: QUEUE_BLOCKED };
    if (m.includes("conversation_cap_reached")) return { ok: false, error: REQUEST_CAP };
    if (m.includes("too_many_joins_for_item")) return { ok: false, error: TOO_MANY_JOINS };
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

/** Pass on an offer, leave a line (both: -> cancelled, which offers it onward), or clear an expired row. */
export async function updateQueueEntry(entryId: unknown, action: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof entryId !== "string" || !isUuid(entryId) || !["pass", "leave", "dismiss"].includes(action as string)) {
    return { ok: false, error: QUEUE_ERROR };
  }
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: QUEUE_ERROR };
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
