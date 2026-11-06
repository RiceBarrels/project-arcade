import { msg } from "@/i18n/msg";
import type { ItemStatus, LoanStatus, QueueStatus } from "@/lib/domain";

/** Status names for loans (badges in the list, the thread and its loan card). */
export const LOAN_STATUS_LABEL: Record<LoanStatus, string> = {
  requested: msg("Requested"),
  approved: msg("Approved"),
  handed_off: msg("Handed off"),
  returned: msg("Returned"),
  damaged: msg("Damaged or lost"),
  declined: msg("Declined"),
  cancelled: msg("Cancelled"),
};
/** Statuses shown with the bold badge: the loan is going on. */
export const LOAN_OPEN: LoanStatus[] = ["approved", "handed_off"];

// Client-safe shapes for the messages UI (no server-only imports here).

// The limit lives with the other message limits now; kept here for the existing imports.
export { MESSAGE_MAX } from "@/lib/domain";
// English source strings: translate where shown, t(DELETED_ACCOUNT).
export const DELETED_ACCOUNT = msg("Deleted account");

// =============================================================================
// Chats and loan cards (docs/messages-plan.md 3.7, supabase/26-28).
// The contract between the data layer (1号: readers, actions, API routes,
// lib/cards.ts, lib/messages/store.ts) and the UI (6号). Times are ISO strings
// as the database sends them, except renderedAt (milliseconds). No copy here:
// lib/cards.ts returns codes, and the UI maps each code to one msg() string.
// =============================================================================

/** loan_cards.kind. Stage cards: request, approved, out, return_check (an open loan has exactly one open). */
export type CardKind = "request" | "return_time" | "approved" | "out" | "return_check" | "queue_offer" | "address_update";

/**
 * loan_cards.outcome; null while the card is open. "withdrawn" is the internal name of a cancelled
 * request (the UI says "Cancelled"); "undone_blocked" is an out card whose handoff the borrower undid
 * after the lender blocked them, so the loan ended as cancelled with the handoff kept on record.
 * "info" is an address_update (posted locked).
 */
export type CardOutcome =
  | "approved"
  | "declined"
  | "withdrawn"
  | "cancelled"
  | "picked_up"
  | "handed_off"
  | "agreed"
  | "countered"
  | "replaced"
  | "brought_back"
  | "returned_ok"
  | "damaged"
  | "undone"
  | "undone_blocked"
  | "not_back"
  | "claimed"
  | "passed"
  | "skipped"
  | "expired"
  | "closed"
  | "info";

/** What cardAction (components/messages/actions.ts) accepts. */
export type CardActionName =
  | "approve" // request, lender; dueAt required
  | "decline" // request, lender
  | "withdraw" // request, borrower ("Cancel request")
  | "got_it" // approved, borrower; dueAt = CardView.handoff.send
  | "hand_over" // approved, lender ("Mark as handed off")
  | "cancel" // approved, either ("Cancel loan")
  | "accept_time" // return_time, not the proposer
  | "counter" // return_time, not the proposer; dueAt
  | "change" // return_time, the proposer; dueAt
  | "propose_time" // tool on approved / out / return_check; dueAt
  | "share_address" // tool on approved / out, lender
  | "returned" // out, borrower ("I've returned it")
  | "undo_handoff" // out, the person who did not confirm the handoff
  | "check_ok" // out (inside the check_return dialog) or return_check, lender
  | "check_damaged" // same; note required
  | "not_back" // return_check, lender
  | "pass" // queue_offer, waiter
  | "skip"; // queue_offer, owner

/**
 * A button that answers the card (it locks it). Not every one is a cardAction:
 * "check_return" (out card, lender) opens the return-check dialog, which then sends check_ok or
 * check_damaged; "claim" (queue_offer, waiter) opens the claim sheet, which calls requestItem.
 */
export type CardButtonName = Exclude<CardActionName, "propose_time" | "share_address"> | "check_return" | "claim";

/** Tools never lock a card (D4). copy_address is browser-only; the other two go through cardAction. */
export type CardToolName = "copy_address" | "share_address" | "propose_time";

/**
 * How a button asks before it acts (plan 1.5). The UI picks the dialog by this and the words by the
 * button name (and the viewer's role).
 */
export type ConfirmKind =
  | "none" // acts on tap: accept_time, not_back
  | "confirm" // an AlertDialog with that button's title, text and confirm/cancel words
  | "approve_sheet" // required return time + what approving shares (MeetingInfo.acceptShares)
  | "time_picker" // the inline return-time picker; sending it is the confirmation (counter, change, propose_time)
  | "damage_note" // a note of DAMAGE_NOTE_MIN+ characters, then the confirm (check_damaged)
  | "return_check" // the return-check dialog: Returned OK, or Damaged or lost (check_return)
  | "share_address" // shows the address that will be shared (the share_address tool)
  | "claim_sheet"; // the three checkboxes, then requestItem (claim)

export interface CardButton {
  name: CardButtonName;
  /** The card's main answer (the default button variant); the others are secondary. */
  primary: boolean;
  confirm: ConfirmKind;
}

/** Why one of the viewer's buttons can't be used yet. The button stays visible and focusable (aria-disabled). */
export type DisabledReason =
  | "item_out_elsewhere" // "This item is out with someone else right now."
  | "item_taken_down" // "This item was taken down."
  | "no_valid_time" // "Agree a return time first."
  | "waiting_for_their_accept" // "Waiting for {name} to accept your return time."
  | "accept_their_time_first" // "Accept {name}'s return time first."
  | "damage_too_soon" // "You can report damage from one hour after the handoff." (until = from when)
  | "damage_unconfirmed"; // "{name} didn't confirm the handoff, so you can report damage from {time}." (until)

export interface DisabledButton {
  name: CardButtonName;
  reason: DisabledReason;
  /** For the damage reasons: from when it works (ISO). */
  until: string | null;
}

/** lender/borrower on loan cards, owner/waiter on queue offers; none = not a party (should not happen under RLS). */
export type CardRole = "lender" | "borrower" | "owner" | "waiter" | "none";

/** The viewer has nothing to tap; the card says who it waits for (the other person's name). */
export type WaitingFor =
  | "answer" // request, borrower: "Waiting for {name} to answer."
  | "time" // return_time, the proposer: "Waiting for {name}."
  | "pickup" // approved, lender: "Waiting for {name} to pick it up."
  | "check" // return_check, borrower: "Waiting for {name} to check it."
  | "claim"; // queue_offer, owner: "{item} is offered to {name}, next in line."

/** States worked out at render time, never stored (plan 1.2). */
export type CardDerived =
  | "time_passed" // return_time whose due_at has passed: "This time has passed."
  | "offer_timed_out" // queue_offer after 48 h: the waiter sees "Time's up"
  | "item_out_elsewhere" // request: another loan of the item is approved or out
  | "item_taken_down" // request or queue_offer on a hidden (or gone) item
  | "no_valid_time"; // approved: no return time ahead, agreed or proposed: "Agree a return time first."

/** The return-time line of an approved or out card. */
export interface ReturnLine {
  at: string;
  /** agreed and still ahead ("Back by {date}"); proposed, not agreed yet; passed ("Was due back {date}"). */
  state: "agreed" | "proposed" | "passed";
}

/**
 * The time a handoff tap would send (approved card), or why it can't (plan 3.8 handoffTime).
 * accepts: the borrower's tap also accepts the lender's pending proposal (it is `send`).
 * pending: the other person's newer proposal that stays pending ("{name} also proposed {date}").
 */
export type HandoffTime = { ok: true; send: string; accepts: boolean; pending: string | null } | { ok: false; reason: DisabledReason };

/** lib/cards.ts cardView(): what one viewer sees on one card, as codes. */
export interface CardView {
  role: CardRole;
  /** The viewer posted the card (from_id). */
  fromMe: boolean;
  /**
   * The card is open AND its loan or offer is still at this card's stage. false with outcome null means
   * the data moved on (the next poll locks it): show the facts, no buttons, no outcome line.
   */
  live: boolean;
  /** The viewer's buttons, in display order. Each may also appear in `disabled`. */
  actions: CardButton[];
  /**
   * Buttons that can't be used yet, with the reason. On an out card the lender's check_damaged appears
   * here (not in actions): it is the "Damaged or lost" choice inside the check_return dialog.
   */
  disabled: DisabledButton[];
  tools: CardToolName[];
  waitingFor: WaitingFor | null;
  derived: CardDerived | null;
  /** "Your move" (mirrors my_conversations.needs_you). */
  needsYou: boolean;
  /** approved and out cards only. */
  returnTime: ReturnLine | null;
  /** approved and out cards while live: show the meeting address (MeetingInfo.address) or the "no meeting place yet" line. */
  showAddress: boolean;
  /** approved card: the viewer's got_it (borrower) or hand_over (lender) time. */
  handoff: HandoffTime | null;
  /** out card: the viewer may undo the handoff until then (ISO); null = no undo for this viewer. */
  undoUntil: string | null;
  /** queue_offer: when the 48 hours end (ISO). */
  offerEndsAt: string | null;
  /** Locked card: who locked it. null = no actor (the system, the console, or a deleted account). */
  outcomeBy: "me" | "other" | null;
  /** The other person's account is gone: anything that needs them is not offered. */
  otherGone: boolean;
}

/** A member as the chat shows them. No avatar in this batch (D20). */
export interface Person {
  id: string;
  display_name: string;
}

/** One row of public.messages (26: conversation_id, seq, client_id; 28: loan_id may be null). */
export interface TextMessage {
  id: string;
  conversation_id: string;
  /** Position in the conversation. 0 on an optimistic row (the store keeps those last). */
  seq: number;
  /** null = the sender deleted their account. */
  sender_id: string | null;
  /** Empty when removed: never render the stored text of a removed message. */
  body: string;
  /** Messages written before 26 keep their loan; new ones have none. */
  loan_id: string | null;
  /** Only on your own rows (readers null it on the other person's, M7). */
  client_id: string | null;
  created_at: string;
  /** The sender deleted their account: show "[message removed]" (S12 c). */
  removed: boolean;
  /** Optimistic rows only (lib/messages/store.ts): "Sending..." or "Not sent." with Try again. */
  local?: "sending" | "failed";
}

/** One row of public.loan_cards (27). The only text is item_title, a public snapshot (D3). */
export interface LoanCard {
  id: string;
  conversation_id: string;
  seq: number;
  /** Set when the card locked (its seq at that moment). */
  changed_seq: number | null;
  kind: CardKind;
  /** null only on queue_offer. */
  loan_id: string | null;
  /** queue_offer only. */
  queue_entry_id: string | null;
  /** null when the item was deleted: show the title with no artwork. */
  item_id: string | null;
  item_title: string;
  /** Who posted it; null = the system or a deleted account. */
  from_id: string | null;
  /** return_time only: the proposed time, frozen. */
  due_at: string | null;
  outcome: CardOutcome | null;
  outcome_by: string | null;
  outcome_at: string | null;
  created_at: string;
}

export type TimelineItem = { type: "text"; message: TextMessage } | { type: "card"; card: LoanCard };

/** The loan behind loan cards (parties only, RLS), plus two facts read from its cards. */
export interface CardLoan {
  id: string;
  status: LoanStatus;
  lender_id: string | null;
  borrower_id: string | null;
  item_id: string | null;
  /** The title snapshot on the loan (05). */
  item_title: string;
  /** null when the item is gone or unreadable. */
  item_category: string | null;
  item_status: ItemStatus | null;
  item_currency: string | null;
  damage_price: number;
  damage_waived: boolean;
  /** The agreed return time; due_proposal_at / due_proposed_by: the pending proposal (18). */
  due_at: string | null;
  due_agreed_at: string | null;
  due_proposal_at: string | null;
  due_proposed_by: string | null;
  approved_at: string | null;
  handed_off_at: string | null;
  /** Who confirmed the handoff (27); null = the console or a deleted account. */
  handed_off_by: string | null;
  /** "I've returned it" (27); null after "Not back yet". */
  borrower_returned_at: string | null;
  damage_note: string | null;
  /** Who already used their one undo on this loan (out cards locked "undone" or "undone_blocked"; F3). */
  undone_by: string[];
  /** The borrower has tapped "I've returned it" at least once (a return_check card exists; F13). */
  return_marked: boolean;
}

/** A queue offer behind a queue_offer card. */
export interface CardOffer {
  entry_id: string;
  status: QueueStatus;
  offered_at: string | null;
  /** The waiter. */
  user_id: string;
  /** The item's owner; null when unknown (the item is gone or hidden from the waiter). */
  owner_id: string | null;
  /** null when the item is hidden or unreadable for this viewer (D39). */
  item: {
    id: string;
    title: string;
    status: ItemStatus;
    category: string;
    currency: string;
    damage_price: number;
    damage_waived: boolean;
  } | null;
}

/** The meeting address facts of one loan, read live (never stored on a card, D3 / 1.14). */
export interface MeetingInfo {
  /** The shared address while the loan is approved or handed off; null when none was shared. */
  address: string | null;
  /** Lender, open request only: the listing address approving would share (null: none set). */
  acceptShares: string | null;
  /** Lender: the listing's address differs from the shared one ("Share updated address"). */
  listingAddressChanged: boolean;
  /** Lender: nothing shared yet but the listing has an address now ("Share meeting address"). */
  canShare: boolean;
  /**
   * Lender, approved or handed-off loan, when canShare or listingAddressChanged: the listing's current
   * address, which the Share confirm shows (it is what share_meeting_place copies). null otherwise.
   */
  shareAddress: string | null;
}

/** Whether you can send in a chat (conversation_state). */
export type SendState =
  | "ok"
  | "you_blocked" // "You blocked {name}." + Unblock
  | "unavailable" // they blocked you (neutral): "You can't send messages to {name}."
  | "deleted" // the other account is gone
  | "adult_only"; // "Confirm you're 18 or older to send messages."

/** Whether you can start a chat with someone (conversation_with, plus your own blocks). */
export type StartState = "ok" | "you_blocked" | "unavailable" | "cap_reached" | "adult_only";

/** A loan the lender's block could end: the borrower can still say they didn't get it until `until` (F2(2) refinement). */
export interface BlockRisk {
  loan_id: string;
  item_title: string;
  until: string;
}

/** A member you blocked (Settings, S12 d). display_name null = that account was deleted. */
export interface BlockedMember {
  id: string;
  display_name: string | null;
  blocked_at: string;
}

/** The page data of one chat (server props; the store merges everything after it). */
export interface ConversationView {
  id: string;
  me: Person;
  /** null = the other account was deleted. */
  other: Person | null;
  state: SendState;
  /** Ordered by seq. A window: everything from olderCursor's item to the newest. */
  items: TimelineItem[];
  /**
   * Open stage cards, open queue offers and open return_time cards of this chat's loans, whatever the
   * window (the open-loans strip; S12 b). Their loans, offers and meeting info are in the maps below.
   */
  openCards: LoanCard[];
  /** seq of the oldest loaded item, for ?before=; null = the start of the chat is loaded. */
  olderCursor: number | null;
  newestSeq: number;
  /** Your read mark when the page rendered (the "New" divider). */
  lastReadSeq: number;
  /** By loan id / queue entry id / loan id: every one that a card in items or openCards points to. */
  loans: Record<string, CardLoan>;
  offers: Record<string, CardOffer>;
  meeting: Record<string, MeetingInfo>;
  /** ?loan=<id> asked for this loan's newest card. */
  focusLoanId: string | null;
  /** Date.now() on the server: the cards' "now" during SSR and hydration. */
  renderedAt: number;
}

/** /messages/with/<id> before the first message. */
export interface NewConversationView {
  me: Person;
  other: Person;
  state: StartState;
  renderedAt: number;
}

/** GET /api/messages/<id>?before=<seq>: an older page. */
export interface FeedPage {
  items: TimelineItem[];
  loans: Record<string, CardLoan>;
  offers: Record<string, CardOffer>;
  meeting: Record<string, MeetingInfo>;
  olderCursor: number | null;
}

/**
 * GET /api/messages/<id>?after=<seq> and every cardAction result: new items (seq > after), cards locked
 * since (changed_seq > after), and the current state of the chat's open loans and offers.
 */
export interface FeedDelta {
  changed: true;
  items: TimelineItem[];
  changedCards: LoanCard[];
  openCards: LoanCard[];
  loans: Record<string, CardLoan>;
  offers: Record<string, CardOffer>;
  meeting: Record<string, MeetingInfo>;
  state: SendState;
  newestSeq: number;
  renderedAt: number;
  /**
   * Set when too much happened since ?after= to send it all: `items` is then the newest page only, and
   * the store starts its window again from olderCursor.
   */
  reset?: { olderCursor: number | null };
}
/** A poll answer: nothing new since `after` (M8: states that change with time alone are not seen here). */
export type FeedPoll = FeedDelta | { changed: false };

/** One row of the chat list (my_conversations). */
export interface ConversationSummary {
  id: string;
  other: Person | null;
  lastActivityAt: string;
  /** The chat's newest seq: the list clears unread locally only when a read mark >= lastSeq was sent. */
  lastSeq: number;
  lastType: "text" | "card";
  lastFromMe: boolean;
  /** Up to 140 characters of the last text; null for a card or a removed text. */
  lastPreview: string | null;
  lastCardKind: CardKind | null;
  lastCardOutcome: CardOutcome | null;
  lastItemTitle: string | null;
  unread: number;
  needsYou: boolean;
  iBlocked: boolean;
}

/** GET /api/messages[?before=<lastActivityAt>,<id>]. next: the cursor for "Show more", null at the end. */
export interface ConversationPage {
  rows: ConversationSummary[];
  next: string | null;
}

/** GET /api/messages/unread (my_unread): the tab and header badges, and the /profile pointer. */
export interface UnreadSummary {
  total: number;
  /** Chats where it is your move. */
  needsYou: number;
  conversations: Record<string, { unread: number; needsYou: boolean }>;
}

// ---- Server Actions (components/messages/actions.ts) --------------------------
// Errors are English source strings (msg): translate where shown, t(res.error).

export interface SendMessageInput {
  conversationId: string;
  body: string;
  /** One per draft (newId(), lib/uuid.ts), so a retry never sends twice. */
  clientId: string;
}
/** state: the send failed because the chat changed (a block, a deleted account, 18+): show that notice instead of Try again. */
export type SendMessageResult = { ok: true; message: TextMessage } | { ok: false; error: string; state?: SendState };

export interface StartConversationInput {
  otherId: string;
  body: string;
  clientId: string;
}
export type StartConversationResult =
  | { ok: true; conversationId: string; view: ConversationView }
  | { ok: false; error: string; state?: StartState };

export interface CardActionInput {
  cardId: string;
  action: CardActionName;
  /** approve, got_it, counter, change, propose_time. */
  dueAt?: string;
  /** check_damaged. */
  note?: string;
  /** The store's newestSeq: the result carries everything after it. */
  afterSeq: number;
}
/**
 * Both answers carry the delta after afterSeq when it could be read, so the card locks at once (also
 * when someone else answered it first). delta null: poll instead.
 */
export type CardActionResult = { ok: true; delta: FeedDelta | null } | { ok: false; error: string; delta: FeedDelta | null };

/**
 * "Confirm you're 18 or older to send messages." + Confirm (copy 39.4): sets the caller's
 * profiles.over_18_confirmed, then re-reads the chat's state (conversationId) or the start page's
 * state (otherId), so the composer unlocks when nothing else stands in the way.
 */
export type ConfirmAdultInput = { conversationId: string } | { otherId: string };
export type ConfirmAdultResult = { ok: true; state: SendState | StartState } | { ok: false; error: string };

/** Block and unblock (components/blocks/actions.ts). */
export type BlockResult = { ok: true } | { ok: false; error: string };
