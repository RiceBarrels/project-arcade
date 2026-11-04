"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { dueAtAllowed, dueAtProblem, isUuid, WRITES_ENABLED } from "@/lib/domain";
import { getCurrentUser } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import {
  ACTIVE_LIMIT,
  ALREADY_CLAIMED,
  APPROVE_BLOCKED,
  DELETE_BLOCKED,
  DELETE_LISTING_ERROR,
  DUE_CHANGED,
  DUE_FAR,
  DUE_OWN_PROPOSAL,
  DUE_PAST,
  DUE_REQUIRED,
  dueAtRefusal,
  ITEM_OUT,
  NO_PHOTOS_RELIST,
  NOT_AVAILABLE_YET,
  OFFER_GONE,
  SAVE_ERROR,
} from "@/components/borrowing/shared";
import type { ActionResult } from "@/components/borrowing/actions";
import { removeItemPhotos } from "@/components/listing/shared";

// The loan card on /messages/[loanId]: the lender answers requests and hands
// items over; either person proposes or accepts the return time. Also skip an
// unanswered queue offer (/messages), and manage one's own listings
// (/lending). Server Actions are public endpoints, so each re-reads the
// session and only touches the caller's own rows; the triggers (supabase/01,
// 05, 06, 11, 13, 14, 16, 18) hold the rules and
// these translate their refusals into copy (English source strings, msg).

const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
function signIn(l: Locale): never {
  redirect(`${localePath("/login", l)}?next=${encodeURIComponent(localePath("/profile", l))}`);
}

/** Which loan status each answer starts from and moves to (loans_before_update). */
const MOVES = {
  approve: ["requested", "approved"],
  decline: ["requested", "declined"],
  handed_off: ["approved", "handed_off"],
  cancel: ["approved", "cancelled"],
} as const;
export type LoanAnswer = keyof typeof MOVES;

/** Copy for a return time the app won't send (missing, passed or too far). */
function dueAtError(dueAt: unknown, now: number) {
  if (typeof dueAt !== "string" || dueAt === "") return DUE_REQUIRED;
  return dueAtProblem(dueAt, now) === "far" ? DUE_FAR : DUE_PAST;
}

/**
 * Approving carries the lender's proposed return time (`dueAt`, ISO) as
 * due_proposal_at in the same update (supabase/18; the database records who
 * proposed it, and never takes a client-written due_at). The handoff needs an
 * agreed time that is still ahead: the database refuses it otherwise, and the
 * card only offers it then.
 */
export async function answerRequest(loanId: unknown, answer: unknown, locale?: unknown, dueAt?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof loanId !== "string" || !isUuid(loanId) || typeof answer !== "string" || !Object.hasOwn(MOVES, answer)) {
    return { ok: false, error: SAVE_ERROR };
  }
  const now = Date.now();
  const due_proposal_at = answer === "approve" ? dueAtAllowed(dueAt, now) : null;
  if (answer === "approve" && !due_proposal_at) return { ok: false, error: dueAtError(dueAt, now) };
  if (answer !== "approve" && dueAt !== undefined) return { ok: false, error: SAVE_ERROR };
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale));

  const [from, to] = MOVES[answer as LoanAnswer];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("loans")
    .update({ status: to, ...(due_proposal_at ? { due_proposal_at } : {}) })
    .eq("id", loanId)
    .eq("lender_id", user.id)
    .eq("status", from)
    .select("item_id, borrower_id");
  if (error) {
    // 13: approving needs an available item; the one-active-loan index says the same.
    if (error.message?.includes("item_not_available") || error.code === "23505") return { ok: false, error: APPROVE_BLOCKED };
    if (error.code === "PGRST204") return { ok: false, error: NOT_AVAILABLE_YET }; // 18 not applied: no due_proposal_at column
    return { ok: false, error: dueAtRefusal(error.message, answer === "handed_off" ? "handoff" : undefined) ?? SAVE_ERROR };
  }
  if (!data?.length) return { ok: false, error: SAVE_ERROR };
  const row = data[0] as { item_id: string | null; borrower_id: string | null };
  updateTag("items");
  if (row.item_id) updateTag(`item:${row.item_id}`);
  updateTag(`owner:${user.id}`);
  return { ok: true };
}

/**
 * Either person proposes a new return time (ISO) while the loan is approved or
 * handed off. Only due_proposal_at is sent: the database records who proposed
 * it, and an agreed time stays in force until the other person accepts the new
 * one (supabase/18).
 */
export async function proposeReturnTime(loanId: unknown, dueAt: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof loanId !== "string" || !isUuid(loanId)) return { ok: false, error: SAVE_ERROR };
  const now = Date.now();
  const due_proposal_at = dueAtAllowed(dueAt, now);
  if (!due_proposal_at) return { ok: false, error: dueAtError(dueAt, now) };
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale));
  if (!isUuid(user.id)) return { ok: false, error: SAVE_ERROR }; // keeps the .or() filter string safe

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("loans")
    .update({ due_proposal_at })
    .eq("id", loanId)
    .or(`borrower_id.eq.${user.id},lender_id.eq.${user.id}`)
    .in("status", ["approved", "handed_off"])
    .select("item_id");
  if (error) {
    if (error.code === "PGRST204") return { ok: false, error: NOT_AVAILABLE_YET };
    return { ok: false, error: dueAtRefusal(error.message) ?? SAVE_ERROR };
  }
  if (!data?.length) return { ok: false, error: SAVE_ERROR };
  const itemId = (data[0] as { item_id: string | null }).item_id;
  // The item page shows the return time to everyone (item_return_time: the proposal while nothing is agreed).
  if (itemId) updateTag(`item:${itemId}`);
  return { ok: true };
}

/**
 * The other person accepts the pending proposal. `dueAt` is the proposal they
 * saw (ISO, due_proposal_at), so one changed in the meantime isn't accepted by
 * mistake. If the proposer deleted their account (due_proposed_by null) the
 * remaining person may accept. The checks here only give a clearer message:
 * accept_return_time (supabase/18) is the authority, and moves the proposal
 * into the agreed due_at.
 */
export async function acceptReturnTime(loanId: unknown, dueAt: unknown, locale?: unknown): Promise<ActionResult> {
  const seen = typeof dueAt === "string" && dueAt.length <= 40 ? Date.parse(dueAt) : NaN;
  if (!WRITES_ENABLED || typeof loanId !== "string" || !isUuid(loanId) || !Number.isFinite(seen)) return { ok: false, error: SAVE_ERROR };
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale));
  if (!isUuid(user.id)) return { ok: false, error: SAVE_ERROR };

  const supabase = await createClient();
  const { data: loan, error: readError } = await supabase
    .from("loans")
    .select("item_id, due_proposal_at, due_proposed_by")
    .eq("id", loanId)
    .or(`borrower_id.eq.${user.id},lender_id.eq.${user.id}`)
    .in("status", ["approved", "handed_off"])
    .maybeSingle<{ item_id: string | null; due_proposal_at: string | null; due_proposed_by: string | null }>();
  // 18 not applied yet: no due_proposal_at column.
  if (readError?.code === "42703") return { ok: false, error: NOT_AVAILABLE_YET };
  if (readError || !loan) return { ok: false, error: SAVE_ERROR };
  if (loan.due_proposal_at !== null && loan.due_proposed_by === user.id) return { ok: false, error: DUE_OWN_PROPOSAL };
  // Gone (accepted by now, or replaced) or a different time: show the card again.
  if (!loan.due_proposal_at || Date.parse(loan.due_proposal_at) !== seen) return { ok: false, error: DUE_CHANGED };

  // The database's own value: it may carry microseconds that a JS Date (milliseconds) would drop,
  // and accept_return_time compares exactly.
  const { error } = await supabase.rpc("accept_return_time", { p_loan: loanId, p_due_at: loan.due_proposal_at });
  if (error) {
    // The function doesn't exist (16 not applied).
    if (error.code === "PGRST202" || error.code === "42883") return { ok: false, error: NOT_AVAILABLE_YET };
    return { ok: false, error: dueAtRefusal(error.message, "accept") ?? SAVE_ERROR };
  }
  if (loan.item_id) updateTag(`item:${loan.item_id}`);
  return { ok: true };
}

/** The owner moves past a queue offer nobody answered (skip_offer, supabase/14). */
export async function skipOffer(entryId: unknown, locale?: unknown): Promise<ActionResult> {
  if (!WRITES_ENABLED || typeof entryId !== "string" || !isUuid(entryId)) return { ok: false, error: SAVE_ERROR };
  const user = await getCurrentUser();
  if (!user) signIn(toLocale(locale));

  const supabase = await createClient();
  const { error } = await supabase.rpc("skip_offer", { p_entry: entryId });
  if (error) {
    if (error.message?.includes("offer_already_claimed")) return { ok: false, error: ALREADY_CLAIMED };
    // Answered, skipped or expired already (another tab, or the other person): the list refreshes.
    if (error.message?.includes("offer_not_found")) return { ok: false, error: OFFER_GONE };
    // 14 not applied yet: the function doesn't exist.
    if (error.code === "PGRST202" || error.code === "42883") return { ok: false, error: NOT_AVAILABLE_YET };
    return { ok: false, error: SAVE_ERROR };
  }
  updateTag("items");
  return { ok: true };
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
  const user = await getCurrentUser();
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
  const user = await getCurrentUser();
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
