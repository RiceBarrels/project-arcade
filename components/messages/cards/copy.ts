import { msg, msgCtx } from "@/i18n/msg";
import type { CardButtonName, CardDerived, CardKind, CardOutcome, CardRole, CardToolName, DisabledReason, WaitingFor } from "../types";

// Every word on a loan card, by the codes lib/cards.ts returns (plan S4: one
// copy file), as written in docs/copy-en.md section 39 (39.8-39.13). English
// source strings: translate where shown, t(KEY) or t.rich(KEY, ...). {name}
// (the other person) and {item} / {title} (the item) go in as <bdi> nodes;
// {date} through DueAt (request-form.tsx), {time} through MessageTime.

/** The stage word in a card's header (and on the open-loans strip's chips). */
export function stageLabel(kind: CardKind, role: CardRole): string {
  switch (kind) {
    case "request":
      return msgCtx("loan stage", "Request");
    case "return_time":
      return msgCtx("loan stage", "Return time");
    case "approved":
      return msgCtx("loan stage", "Approved");
    case "out":
      return msgCtx("loan stage", "Out on loan");
    case "return_check":
      return msgCtx("loan stage", "Return check");
    case "queue_offer":
      return role === "owner" ? msgCtx("loan stage", "Queue offer") : msgCtx("loan stage", "Your turn");
    case "address_update":
      return msgCtx("loan stage", "Meeting address");
  }
}

/**
 * The card's title. `gone`: the other person's account was deleted (their own wording where
 * "a deleted account" reads better than the name). {date} on return_time cards: the proposed time.
 * queue_offer for the waiter takes {title}.
 */
export function cardTitle(kind: CardKind, role: CardRole, fromMe: boolean, gone: boolean): string {
  switch (kind) {
    case "request":
      if (role !== "lender") return msg("You asked to borrow {item}.");
      return gone ? msg("A deleted account wants to borrow {item}.") : msg("{name} wants to borrow {item}.");
    case "return_time":
      if (fromMe) return msg("You proposed a return time for {item}: {date}.");
      return gone ? msg("A deleted account proposed a return time for {item}: {date}.") : msg("{name} proposed a return time for {item}: {date}.");
    case "approved":
      return msg("Approved: {item}");
    case "out":
      if (role === "borrower") return gone ? msg("You're borrowing {item} from a deleted account.") : msg("You're borrowing {item} from {name}.");
      return gone ? msg("A deleted account has {item}.") : msg("{name} has {item}.");
    case "return_check":
      if (role !== "lender") return msg("You said {item} is back.");
      return gone ? msg("A deleted account says {item} is back. Check it.") : msg("{name} says {item} is back. Check it.");
    case "queue_offer":
      if (role === "waiter") return msg("Your turn: {title}.");
      return gone ? msg("{item} is offered to a deleted account, next in line.") : msg("{item} is offered to {name}, next in line.");
    case "address_update":
      return fromMe ? msg("You shared a new meeting address for {item}.") : msg("{name} shared a new meeting address for {item}.");
  }
}

/** The approved card's line for the borrower (the lender's is its waiting line). */
export const PICK_UP = msg("Pick it up from {name}.");

/** "Waiting for…" lines; claim: the owner's line while the offer waits. */
export const WAITING: Record<WaitingFor, string> = {
  answer: msg("Waiting for {name} to answer."),
  time: msg("Waiting for {name}."),
  pickup: msg("Waiting for {name} to pick it up."),
  check: msg("Waiting for {name} to check it."),
  claim: msg("If they don't answer, you can skip them and offer it to the next person."),
};
/** The owner's line once the 48 hours are over. */
export const OFFER_UNANSWERED = msg("{name} didn't answer within 48 hours. Skip them to offer it to the next person.");

/** States worked out from the time or the item (lib/cards.ts derived). */
export const DERIVED: Record<CardDerived, string> = {
  time_passed: msg("This proposed time has passed. Suggest another time."),
  offer_timed_out: msg("Time's up. This one moved on to the next person in the queue. You can join the queue again later."),
  item_out_elsewhere: msg("This item is out with someone else right now."),
  item_taken_down: msg("This item was taken down."),
  no_valid_time: msg("Agree a return time first."),
};

/** Why a button can't be used yet. {name}: the other person; {date}: from when. */
export const DISABLED: Record<DisabledReason, string> = {
  item_out_elsewhere: msg("This item is out with someone else right now."),
  item_taken_down: msg("This item was taken down."),
  no_valid_time: msg("Agree a return time first."),
  waiting_for_their_accept: msg("Waiting for {name} to accept your return time."),
  accept_their_time_first: msg("Accept {name}'s return time first."),
  damage_too_soon: msg("You can report damage from one hour after the handoff."),
  damage_unconfirmed: msg("{name} didn't confirm the handoff, so you can report damage from {date}."),
};

/** The return-time line: approved cards (30.4d) and out cards (39.11). {date}: the time. */
export const RETURN_LINE = {
  agreed: msg("Agreed return time: {date}"),
  proposed: msg("Proposed return time: {date} (not agreed yet)"),
  none: msg("Return time not agreed yet"),
  passedApproved: msg("The agreed return time has passed. Agree a new one before the handoff."),
  passedOut: msg("The return time has passed."),
} as const;

/** Damage lines on the request card and the "I've got it" confirm. */
export const DAMAGE = {
  lender: msg("Damage price: {amount}. The borrower agreed to it."),
  borrower: msg("Damage price: {amount}. You agreed to it."),
  none: msg("No charge if damaged"),
} as const;

/** A locked card's outcome line: "card outcome::{outcome} · {time}" around the label below. */
export const OUTCOME_FORMAT = msgCtx("card outcome", "{outcome} · {time}");

/**
 * A locked card's outcome label (39.13). by: who locked it ("me", the other person, or null: no
 * actor, the system, or an account since deleted). null for an address update (no outcome line).
 */
export function outcomeLabel(outcome: CardOutcome, by: "me" | "other" | null, role: CardRole): string | null {
  switch (outcome) {
    case "info":
      return null;
    case "approved":
      return msg("Approved");
    case "declined":
      return msg("Declined");
    case "withdrawn":
      return msg("Cancelled");
    case "cancelled":
      return by === "me" ? msg("Cancelled by you") : by === "other" ? msg("Cancelled by {name}") : msg("Cancelled");
    case "picked_up":
      return msg("Picked up");
    case "handed_off":
      return msg("Handed over");
    case "agreed":
      return msg("Agreed");
    case "countered":
      return by === "me"
        ? msg("You suggested another time")
        : by === "other"
          ? msg("{name} suggested another time")
          : msg("A deleted account suggested another time");
    case "replaced":
      return msg("Replaced by a newer time");
    case "brought_back":
      return msg("Brought back");
    case "returned_ok":
      return msg("Returned OK");
    case "damaged":
      return msg("Damaged or lost");
    case "undone":
      return msg("Undone: not handed over");
    case "undone_blocked":
      if (role === "borrower") return msg("You said you didn't get it, so the loan was cancelled");
      return by === "other"
        ? msg("{name} said they didn't get it, so the loan was cancelled")
        : msg("A deleted account said they didn't get it, so the loan was cancelled");
    case "not_back":
      return msg("Not back yet");
    case "claimed":
      return msg("Claimed");
    case "passed":
      return msg("Passed");
    case "skipped":
      return msg("Skipped");
    case "expired":
      return msg("Ran out of time");
    case "closed":
      return msg("Closed");
  }
}

/** A card locked as damaged (39.11). */
export const DAMAGE_NOTE_LABEL = msg("Damage note");
export const DAMAGE_PRICE = msg("Damage price: {price}");
export const DAMAGE_SETTLE = msg("You two settle the damage price directly. The site doesn't collect or hold payment.");

/** The address block on approved and out cards (37.5, existing). */
export const NO_PLACE_YET = msg("No meeting place set yet. Agree one here.");

// ---- Buttons and tools ------------------------------------------------------

/** A button's words. `agreed`: the loan already has an agreed return time ("Accept the new time"). */
export function buttonLabel(name: CardButtonName, role: CardRole, agreed = false): string {
  switch (name) {
    case "approve":
      return msg("Approve");
    case "decline":
      return msg("Decline");
    case "withdraw":
      return msg("Cancel request");
    case "got_it":
      return msg("I've got it");
    case "hand_over":
      return msg("Mark as handed off");
    case "cancel":
      return role === "borrower" ? msg("Cancel request") : msg("Cancel loan");
    case "accept_time":
      return agreed ? msg("Accept the new time") : msg("Accept this time");
    case "counter":
      return msg("Suggest another time");
    case "change":
      return msg("Change your proposal");
    case "returned":
      return msg("I've returned it");
    case "undo_handoff":
      return role === "lender" ? msg("It wasn't handed over") : msg("I didn't get it");
    case "check_return":
      return msg("Check the return");
    case "check_ok":
      return msg("Returned OK");
    case "check_damaged":
      return msg("Damaged or lost");
    case "not_back":
      return msg("Not back yet");
    case "claim":
      return msg("Claim it");
    case "pass":
      return msg("Pass for now");
    case "skip":
      return msg("Skip");
  }
}

/** A tool's words. `updated`: the listing's address changed since it was shared. */
export function toolLabel(name: CardToolName, updated = false): string {
  switch (name) {
    case "copy_address":
      return msg("Copy address");
    case "share_address":
      return updated ? msg("Share updated address") : msg("Share meeting address");
    case "propose_time":
      return msg("Propose a return time");
  }
}

export const UNDO_UNTIL = msg("You can undo the handoff until {date}.");

// ---- Confirm dialogs (plan 1.5; 39.8-39.12) ---------------------------------
// title, body lines, the confirming button, the button that goes back. Lines
// that depend on facts (the return time, the damage price) are added by the
// dialog.

export interface ConfirmCopy {
  title: string;
  body: string[];
  confirm: string;
  back: string;
}

const GO_BACK = msg("Go back");
const NOT_YET = msg("Not yet");

/** The words of a "confirm" button's dialog. `blockedUndo`: the borrower's undo while the lender has blocked them. */
export function confirmCopy(name: CardButtonName, role: CardRole, blockedUndo = false): ConfirmCopy | null {
  switch (name) {
    case "decline":
      return { title: msg("Decline this request?"), body: [msg("{name} will see that you said no.")], confirm: msg("Decline"), back: GO_BACK };
    case "withdraw":
      return { title: msg("Cancel your request?"), body: [msg("The lender will see that you cancelled it.")], confirm: msg("Cancel request"), back: GO_BACK };
    case "cancel":
      return role === "borrower"
        ? {
            title: msg("Cancel your request?"),
            body: [msg("The lender already approved it. Cancelling frees the item for the next person.")],
            confirm: msg("Cancel request"),
            back: GO_BACK,
          }
        : {
            title: msg("Cancel this loan?"),
            body: [msg("{name} will see that the loan was cancelled, and your item is free again.")],
            confirm: msg("Cancel loan"),
            back: GO_BACK,
          };
    case "got_it":
      return { title: msg("Got {item}?"), body: [msg("Only tap this once it's in your hands. You agree to bring it back by {date}.")], confirm: msg("I've got it"), back: NOT_YET };
    case "hand_over":
      return {
        title: msg("Mark as handed off?"),
        body: [msg("Do this once {name} has the item. If they didn't get it, they can say so within 24 hours.")],
        confirm: msg("Mark as handed off"),
        back: GO_BACK,
      };
    case "returned":
      return {
        title: msg("Gave {item} back?"),
        body: [msg("Only tap this once {name} has it back. Then they check it and close the loan.")],
        confirm: msg("I've returned it"),
        back: NOT_YET,
      };
    case "undo_handoff":
      return {
        title: msg("Undo the handoff?"),
        body: [
          role === "lender"
            ? msg("Only do this if {name} doesn't have {item}. The loan goes back to Approved, so you can hand it over again. You can undo a handoff on this loan once.")
            : blockedUndo
              ? msg("Only do this if you never got {item}. This cancels the loan. The handoff stays on record.")
              : msg("Only do this if you never got {item}. The loan goes back to Approved, so it can be handed over again. After that, only {name} can cancel the loan. You can undo a handoff on this loan once."),
        ],
        confirm: msg("Undo handoff"),
        back: GO_BACK,
      };
    case "check_ok":
      return {
        title: msg("Mark {item} as returned OK?"),
        body: [msg("This closes the loan with no damage, so no damage price is due.")],
        confirm: msg("Returned OK"),
        back: GO_BACK,
      };
    case "pass":
      return {
        title: msg("Pass on {item}?"),
        body: [msg("It goes to the next person in line. You can join the queue again later.")],
        confirm: msg("Pass for now"),
        back: GO_BACK,
      };
    case "skip":
      return {
        title: msg("Skip this offer?"),
        body: [msg("{name} loses this turn, and the next person in line gets the offer.")],
        confirm: msg("Skip"),
        back: GO_BACK,
      };
    default:
      return null;
  }
}

/** Extra lines of the "I've got it" and "Mark as handed off" confirms. */
export const GOT_IT_PENDING = msg("{name} also proposed a new time, {date}. You can accept it later.");
export const GOT_IT_DAMAGE = msg("If it comes back damaged or lost, the damage price is {amount}.");
export const GOT_IT_NO_CHARGE = msg("The lender has set no charge if this comes back damaged or lost.");

/** The share tool's confirm (the address itself is shown between). */
export const SHARE_CONFIRM = { title: msg("Share this meeting address with {name}?"), confirm: msg("Share"), back: GO_BACK } as const;
