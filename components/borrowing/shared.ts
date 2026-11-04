// Copy shared by the borrowing forms and their Server Actions (./actions.ts).
// English source strings (msg): translate where shown, t(REQUEST_ERROR).

import { msg } from "@/i18n/msg";

export const REQUEST_ERROR = msg("Couldn't send your request. Please try again.");
export const QUEUE_FIRST = msg("Someone is already in line for this item. Join the queue instead.");
export const NOT_AVAILABLE = msg("This item isn't available right now.");
export const ALREADY_ASKED = msg("You've already asked to borrow this item.");
export const ALREADY_QUEUED = msg("You're already in the queue for this item.");
export const QUEUE_ERROR = msg("Couldn't update your queue. Please try again.");
export const SAVE_ERROR = msg("Couldn't save your changes. Please try again.");

// Limits and rules from supabase/11, 13 and 14 (refusals mapped to copy).
export const TOO_MANY_REQUESTS = msg("You have 10 open requests. Wait for some answers before asking for more.");
export const TOO_OFTEN = msg("You've asked for this item too often. Please try again in a few days.");
export const QUEUE_LIMIT = msg("You can wait in up to 20 queues at a time.");
export const DAMAGE_NOTE_MIN = 10;
export const DAMAGE_NOTE_SHORT = msg("Please describe the damage in at least 10 characters.");
export const DAMAGE_TOO_SOON = msg("You can report damage from one hour after the handoff.");
// The owner changed the damage price while the borrower had the page open (checked here and by supabase/17).
export const DAMAGE_PRICE_CHANGED = msg("The damage price for this item just changed. Please check it again before you send your request.");
// skip_offer found nothing to skip: answered, skipped or expired already (another tab, or the other person).
export const OFFER_GONE = msg("This offer isn't waiting any more. It was already answered, skipped or ran out of time.");

// Lender side (components/loans/actions.ts).
export const APPROVE_BLOCKED = msg("This item is taken down or already out on loan. Relist it, or decline the request.");
export const ALREADY_CLAIMED = msg("This person already asked for the item. Answer their request instead.");
export const NOT_AVAILABLE_YET = msg("This isn't available yet. Please try again later.");
export const ITEM_OUT = msg("This item is out on loan. Finish the loan first.");
export const ACTIVE_LIMIT = msg("You can have up to 25 active listings. Take one down first.");
export const DELETE_BLOCKED = msg("This item has an open request or loan. Answer or finish it first, or take the listing down instead.");
export const DELETE_LISTING_ERROR = msg("Couldn't delete the listing. Please try again.");
export const NO_PHOTOS_RELIST = msg("This listing has no photos, so it can't be relisted. Edit it to add a photo first.");

// Return time (supabase/16 and 18).
export const DUE_REQUIRED = msg("Please choose a return date and time.");
export const DUE_PAST = msg("Please choose a return time later than now.");
export const DUE_FAR = msg("The return time can be at most 30 days from now.");
export const DUE_LOCKED = msg("The return time can't be changed once the loan has ended.");
export const DUE_NOT_AGREED = msg("You can mark it as handed off once you both agree a return time.");
export const DUE_PASSED_HANDOFF = msg("The agreed return time has passed. Agree a new one before the handoff.");
export const DUE_OWN_PROPOSAL = msg("You proposed this time. The other person needs to accept it.");
export const DUE_CHANGED = msg("The return time was changed in the meantime. Check the new one.");
export const DUE_NOT_PARTY = msg("Only the lender and the borrower can change the return time.");
export const DUE_ON_REQUEST = msg("The lender proposes the return time when approving the request.");
export const DUE_PROPOSAL_PASSED = msg("This proposed time has passed. Suggest another time.");

// The database's refusals (text before the colon, loans triggers and
// accept_return_time in supabase/16 and 18). Kept in one place so a renamed code
// only changes here.
const DUE_CODES: [code: string, copy: string][] = [
  ["due_at_required", DUE_REQUIRED],
  ["due_at_too_early", DUE_PAST],
  ["due_at_too_far", DUE_FAR],
  ["due_at_not_agreed", DUE_NOT_AGREED],
  ["due_at_own_proposal", DUE_OWN_PROPOSAL],
  ["due_at_changed", DUE_CHANGED],
  ["due_at_not_party", DUE_NOT_PARTY],
  ["due_at_locked", DUE_LOCKED],
  ["due_at_not_allowed_on_request", DUE_ON_REQUEST],
  // Approving is the lender's (the state machine refuses a borrower first; kept for completeness).
  ["due_at_lender_only", DUE_ON_REQUEST],
  // The app never writes the agreed time, who proposed or who agreed: a refusal here is a bug, not something the person can fix.
  ["due_at_fields_locked", SAVE_ERROR],
];

/**
 * Copy for a return-time refusal, or null when the error is something else.
 * A passed time (due_at_too_early) on a handoff or an acceptance gets its own line.
 */
export function dueAtRefusal(message: string | undefined, on?: "handoff" | "accept") {
  if (!message) return null;
  if (on && message.includes("due_at_too_early")) return on === "handoff" ? DUE_PASSED_HANDOFF : DUE_PROPOSAL_PASSED;
  return DUE_CODES.find(([code]) => message.includes(code))?.[1] ?? null;
}
