"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { PostgrestError } from "@supabase/supabase-js";
import {
  ALREADY_CLAIMED,
  APPROVE_BLOCKED,
  DAMAGE_NOTE_MIN,
  DAMAGE_NOTE_SHORT,
  DAMAGE_TOO_SOON,
  DUE_CHANGED,
  DUE_FAR,
  DUE_PAST,
  DUE_REQUIRED,
  dueAtRefusal,
  OFFER_GONE,
} from "@/components/borrowing/shared";
import type {
  CardActionInput,
  CardActionName,
  CardActionResult,
  ConfirmAdultInput,
  ConfirmAdultResult,
  FeedDelta,
  LoanCard,
  SendMessageInput,
  SendMessageResult,
  SendState,
  StartConversationInput,
  StartConversationResult,
  StartState,
  TextMessage,
} from "@/components/messages/types";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/i18n/config";
import { cardActionAllowed, cardView, handoffTime, sameTime } from "@/lib/cards";
import { getCardLoans, getCardOffers, getConversationView, getFeedDelta, getMeetingPlaces, getStartTarget } from "@/lib/data/conversations";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { dueAtAllowed, dueAtProblem, isUuid, MESSAGE_MAX, WRITES_ENABLED } from "@/lib/domain";
import { MOVE_TAGS, runMove } from "@/lib/loan-moves";
import {
  ADULT_CONFIRM_ERROR,
  CARD_ANSWERED,
  CARD_CHANGED,
  CARD_FAILED,
  DAMAGE_UNCONFIRMED,
  MESSAGE_EMPTY,
  MESSAGE_RATE_LIMITED,
  MESSAGE_TOO_LONG,
  SEND_ERROR,
  SHARE_LIMIT,
  TOO_MANY_PROPOSALS,
  UNDO_CLOSED,
} from "@/lib/messages/errors";
import { createClient } from "@/lib/supabase/server";

// Chat writes (docs/messages-plan.md 3.6). Server Actions are public
// endpoints: each one checks WRITES_ENABLED, re-reads the session, takes no
// user id from the client and lets RLS and the triggers (supabase/26-28)
// decide. Errors are English source strings (lib/messages/errors.ts); the UI
// translates them, with { name } for the other person.
// sendMessage and startConversation never call updateTag or refresh (D23): the
// page must not re-render under the keyboard. cardAction tags as the old
// actions did (lib/loan-moves.ts) and returns everything after the caller's
// newest seq, so the card locks at once (D24).

const toLocale = (v: unknown): Locale => (isLocale(v) ? v : DEFAULT_LOCALE);
function signIn(l: Locale): never {
  redirect(`${localePath("/login", l)}?next=${encodeURIComponent(localePath("/messages", l))}`);
}

/** Characters as Postgres counts them (char_length: code points, not UTF-16 units). */
const chars = (s: string) => Array.from(s);

/** The text to send, or the refusal (05: 1 to 2000 characters, not blank). */
function checkBody(body: unknown): { body: string } | { error: string } {
  if (typeof body !== "string") return { error: SEND_ERROR };
  const text = body.trim();
  if (text.length === 0) return { error: MESSAGE_EMPTY };
  if (chars(text).length > MESSAGE_MAX) return { error: MESSAGE_TOO_LONG };
  return { body: text };
}

const has = (e: PostgrestError | null, code: string) => !!e?.message?.includes(code);

const MESSAGE_COLS = "id, conversation_id, seq, sender_id, body, loan_id, client_id, created_at";
type MessageRow = Omit<TextMessage, "removed" | "seq"> & { seq: number | string };
const ownText = (r: MessageRow): TextMessage => ({ ...r, seq: Number(r.seq), removed: false });

/** The chat's send state now (after a refusal that may mean it changed). */
async function stateOf(conversationId: string): Promise<SendState | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("conversation_state", { p_conversation: conversationId });
  if (error) return null;
  const reason = ((Array.isArray(data) ? data[0] : data) as { reason?: string } | null)?.reason;
  return reason === "you_blocked" || reason === "unavailable" || reason === "deleted" || reason === "adult_only" || reason === "ok" ? reason : null;
}

/** A text into a chat you're in. A retry with the same clientId never sends twice (messages_client_once). */
export async function sendMessage(input: SendMessageInput, locale?: unknown): Promise<SendMessageResult> {
  const { conversationId, clientId } = input ?? ({} as SendMessageInput);
  if (!WRITES_ENABLED || typeof conversationId !== "string" || !isUuid(conversationId) || typeof clientId !== "string" || !isUuid(clientId)) {
    return { ok: false, error: SEND_ERROR };
  }
  const checked = checkBody(input.body);
  if ("error" in checked) return { ok: false, error: checked.error };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: SEND_ERROR };
  if (!user) signIn(toLocale(locale));

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, sender_id: user.id, body: checked.body, client_id: clientId })
    .select(MESSAGE_COLS)
    .single();
  if (!error && data) return { ok: true, message: ownText(data as unknown as MessageRow) };

  // Sent before (a retry after a lost answer): treat it as sent.
  if (error?.code === "23505" && has(error, "messages_client_once")) {
    const again = await supabase.from("messages").select(MESSAGE_COLS).eq("sender_id", user.id).eq("client_id", clientId).maybeSingle();
    if (again.data) return { ok: true, message: ownText(again.data as unknown as MessageRow) };
    return { ok: false, error: SEND_ERROR };
  }
  if (has(error, "message_rate_limited")) return { ok: false, error: MESSAGE_RATE_LIMITED };
  if (error?.code === "23514") return { ok: false, error: MESSAGE_TOO_LONG };
  // A block, a deleted account or 18+ (or RLS, which says the same for a chat you can't write to): show that state.
  if (has(error, "message_unavailable") || has(error, "message_closed") || has(error, "message_adult_only") || error?.code === "42501") {
    const state = await stateOf(conversationId);
    if (state && state !== "ok") return { ok: false, error: SEND_ERROR, state };
  }
  return { ok: false, error: SEND_ERROR };
}

/** The first message to someone: creates the chat and the message in one go (start_conversation, 28). */
export async function startConversation(input: StartConversationInput, locale?: unknown): Promise<StartConversationResult> {
  const { otherId, clientId } = input ?? ({} as StartConversationInput);
  if (!WRITES_ENABLED || typeof otherId !== "string" || !isUuid(otherId) || typeof clientId !== "string" || !isUuid(clientId)) {
    return { ok: false, error: SEND_ERROR };
  }
  const checked = checkBody(input.body);
  if ("error" in checked) return { ok: false, error: checked.error };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: SEND_ERROR };
  if (!user) signIn(toLocale(locale));
  if (otherId === user.id) return { ok: false, error: SEND_ERROR };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("start_conversation", { p_other: otherId, p_body: checked.body, p_client_id: clientId });
  if (error) {
    if (has(error, "message_rate_limited")) return { ok: false, error: MESSAGE_RATE_LIMITED };
    if (error.code === "23514") return { ok: false, error: MESSAGE_TOO_LONG };
    const startState = async (): Promise<StartState | undefined> => {
      const target = await getStartTarget(otherId, user).catch(() => null);
      return target && "state" in target && target.state !== "ok" ? target.state : undefined;
    };
    if (has(error, "conversation_cap_reached")) return { ok: false, error: SEND_ERROR, state: "cap_reached" };
    if (has(error, "message_adult_only")) return { ok: false, error: SEND_ERROR, state: "adult_only" };
    if (has(error, "message_unavailable")) return { ok: false, error: SEND_ERROR, state: (await startState()) ?? "unavailable" };
    return { ok: false, error: SEND_ERROR };
  }
  const conversationId = typeof data === "string" ? data : null;
  if (!conversationId || !isUuid(conversationId)) return { ok: false, error: SEND_ERROR };
  const view = await getConversationView(conversationId, { id: user.id, display_name: user.display_name });
  if (!view) return { ok: false, error: SEND_ERROR };
  return { ok: true, conversationId, view };
}

/**
 * "Confirm you're 18 or older to send messages." (copy 39.4): sets the caller's own flag, as requestItem
 * does (components/borrowing/actions.ts), then reads the state again.
 */
export async function confirmAdult(input: ConfirmAdultInput, locale?: unknown): Promise<ConfirmAdultResult> {
  const conversationId = input && "conversationId" in input ? input.conversationId : null;
  const otherId = input && "otherId" in input ? input.otherId : null;
  if (!WRITES_ENABLED || !(typeof conversationId === "string" ? isUuid(conversationId) : typeof otherId === "string" && isUuid(otherId))) {
    return { ok: false, error: ADULT_CONFIRM_ERROR };
  }
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: ADULT_CONFIRM_ERROR };
  if (!user) signIn(toLocale(locale));
  if (!user.over_18_confirmed) {
    const supabase = await createClient();
    const { error } = await supabase.from("profiles").update({ over_18_confirmed: true }).eq("id", user.id);
    if (error) return { ok: false, error: ADULT_CONFIRM_ERROR };
    // No updateTag: the public profile pages don't show the flag, and a tag would re-render the chat (D23).
  }
  if (conversationId) {
    const state = await stateOf(conversationId);
    return state ? { ok: true, state } : { ok: false, error: ADULT_CONFIRM_ERROR };
  }
  const target = await getStartTarget(otherId!, { id: user.id, display_name: user.display_name }).catch(() => null);
  if (!target) return { ok: false, error: ADULT_CONFIRM_ERROR };
  return { ok: true, state: "state" in target ? target.state : "ok" };
}

const ACTIONS: CardActionName[] = [
  "approve",
  "decline",
  "withdraw",
  "got_it",
  "hand_over",
  "cancel",
  "accept_time",
  "counter",
  "change",
  "propose_time",
  "share_address",
  "returned",
  "undo_handoff",
  "check_ok",
  "check_damaged",
  "not_back",
  "pass",
  "skip",
];
const NEEDS_TIME = new Set<CardActionName>(["approve", "counter", "change", "propose_time", "got_it"]);

/** Copy for a picked return time the app won't send (missing, passed or more than 30 days ahead). */
function dueAtError(dueAt: unknown, now: number) {
  if (typeof dueAt !== "string" || dueAt === "") return DUE_REQUIRED;
  return dueAtProblem(dueAt, now) === "far" ? DUE_FAR : DUE_PAST;
}

const CARD_COLS =
  "id, conversation_id, seq, changed_seq, kind, loan_id, queue_entry_id, item_id, item_title, from_id, due_at, outcome, outcome_by, outcome_at, created_at";

async function readCard(cardId: string): Promise<LoanCard | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("loan_cards").select(CARD_COLS).eq("id", cardId).maybeSingle();
  if (error || !data) return null;
  const r = data as unknown as LoanCard & { seq: number | string; changed_seq: number | string | null };
  return { ...r, seq: Number(r.seq), changed_seq: r.changed_seq === null ? null : Number(r.changed_seq) };
}

/** The delta after `afterSeq`, or null when it can't be read (the failure still reports its error). */
async function deltaAfter(conversationId: string, userId: string, afterSeq: number): Promise<FeedDelta | null> {
  const poll = await getFeedDelta(conversationId, userId, afterSeq, true).catch(() => null);
  return poll && poll.changed ? poll : null;
}

/** Copy for a database refusal of a card move. */
function refusal(action: CardActionName, error: PostgrestError): string {
  if (error.code === "23505") return has(error, "loans_one_active_per_item") ? APPROVE_BLOCKED : CARD_FAILED;
  if (has(error, "item_not_available")) return APPROVE_BLOCKED;
  if (has(error, "damage_unconfirmed")) return DAMAGE_UNCONFIRMED;
  if (has(error, "damage_too_soon")) return DAMAGE_TOO_SOON;
  if (has(error, "damage_note_required")) return DAMAGE_NOTE_SHORT;
  if (has(error, "handoff_undo_closed")) return UNDO_CLOSED;
  if (has(error, "due_at_too_many_proposals")) return TOO_MANY_PROPOSALS;
  if (has(error, "meeting_share_limit")) return SHARE_LIMIT;
  if (has(error, "offer_already_claimed")) return ALREADY_CLAIMED;
  if (has(error, "offer_not_found")) return OFFER_GONE;
  const due = dueAtRefusal(error.message, action === "got_it" || action === "hand_over" ? "handoff" : action === "accept_time" ? "accept" : undefined);
  if (due) return due;
  // The loan moved on meanwhile (or a block arrived in a race): look at the card again.
  if (
    ["handoff_not_open", "return_mark_locked", "request_unavailable", "borrower_cancel_closed", "illegal loan transition", "meeting_"].some(
      (code) => has(error, code),
    )
  ) {
    return CARD_CHANGED;
  }
  return CARD_FAILED;
}

/**
 * One tap on a card button or tool (D7). Re-reads the card and its loan or offer under RLS, refuses a
 * locked card (CARD_ANSWERED) and anything lib/cards.ts doesn't offer this viewer now (CARD_CHANGED),
 * then runs the move filtered on the card's own stage (lib/loan-moves.ts). Every answer carries the
 * delta after afterSeq when it can be read.
 */
export async function cardAction(input: CardActionInput, locale?: unknown): Promise<CardActionResult> {
  const { cardId, action, afterSeq } = input ?? ({} as CardActionInput);
  if (
    !WRITES_ENABLED ||
    typeof cardId !== "string" ||
    !isUuid(cardId) ||
    !ACTIONS.includes(action) ||
    typeof afterSeq !== "number" ||
    !Number.isSafeInteger(afterSeq) ||
    afterSeq < 0
  ) {
    return { ok: false, error: CARD_FAILED, delta: null };
  }
  const now = Date.now();
  let dueAt: string | null = null;
  if (NEEDS_TIME.has(action)) {
    // got_it sends the time its confirm showed; the others a newly picked one (16's 30-day rule).
    dueAt = action === "got_it" ? (typeof input.dueAt === "string" && input.dueAt.length <= 40 ? input.dueAt : null) : dueAtAllowed(input.dueAt, now);
    if (!dueAt) return { ok: false, error: action === "got_it" ? CARD_CHANGED : dueAtError(input.dueAt, now), delta: null };
  }
  let note: string | null = null;
  if (action === "check_damaged") {
    note = typeof input.note === "string" ? chars(input.note.trim()).slice(0, 1000).join("") : "";
    if (chars(note).length < DAMAGE_NOTE_MIN) return { ok: false, error: DAMAGE_NOTE_SHORT, delta: null };
  }
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so this action's own error, not sign-in.
  if (user === undefined) return { ok: false, error: CARD_FAILED, delta: null };
  if (!user) signIn(toLocale(locale));

  const card = await readCard(cardId);
  if (!card) return { ok: false, error: CARD_FAILED, delta: null };
  const fail = async (error: string): Promise<CardActionResult> => ({ ok: false, error, delta: await deltaAfter(card.conversation_id, user.id, afterSeq) });
  if (card.outcome !== null) return fail(CARD_ANSWERED);

  const [loans, offers] = await Promise.all([getCardLoans(card.loan_id ? [card.loan_id] : []), getCardOffers([card])]);
  const loan = card.loan_id ? (loans[card.loan_id] ?? null) : null;
  const offer = card.queue_entry_id ? (offers[card.queue_entry_id] ?? null) : null;
  const meeting = loan && action === "share_address" ? ((await getMeetingPlaces([loan], user.id))[loan.id] ?? null) : null;
  const ctx = { loan, offer, meeting, viewerId: user.id, now };
  if (!cardActionAllowed(card, action, ctx)) return fail(CARD_CHANGED);

  // Times the database compares exactly go as its own strings (S2 c).
  if (action === "got_it") {
    const time = loan ? handoffTime(loan, user.id, now) : null;
    if (!time || !time.ok) return fail(CARD_CHANGED);
    if (!sameTime(time.send, dueAt)) return fail(DUE_CHANGED);
    dueAt = time.send;
  }
  if (action === "accept_time") dueAt = loan?.due_proposal_at ?? null;

  const supabase = await createClient();
  const role = cardView(card, ctx).role;
  const result = await runMove(supabase, action, { card, loan, offer, role, userId: user.id, dueAt, note });
  if (result.error) return fail(refusal(action, result.error));
  if (!result.matched) {
    // Nothing matched the filters: answered by someone else, or the loan moved on.
    const now2 = await readCard(cardId);
    return fail(now2 && now2.outcome !== null ? CARD_ANSWERED : CARD_CHANGED);
  }

  const lenderId = loan?.lender_id ?? offer?.owner_id ?? null;
  const borrowerId = loan?.borrower_id ?? offer?.user_id ?? null;
  for (const tag of MOVE_TAGS[action]({ itemId: card.item_id, lenderId, borrowerId })) updateTag(tag);
  return { ok: true, delta: await deltaAfter(card.conversation_id, user.id, afterSeq) };
}
