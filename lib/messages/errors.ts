// Copy for the chat actions' refusals (docs/copy-en.md section 39), as English
// source strings (msg): translate where shown. Strings with {name} are about
// the other person in the chat: t(error, { name }).

import { msg } from "@/i18n/msg";

// Texts (39.4).
export const SEND_ERROR = msg("Couldn't send your message. Please try again.");
export const MESSAGE_EMPTY = msg("Please write a message first.");
export const MESSAGE_TOO_LONG = msg("Messages can be up to 2,000 characters.");
export const MESSAGE_RATE_LIMITED = msg("You're sending messages fast. Wait a bit, then try again.");
export const ADULT_CONFIRM_ERROR = msg("Something went wrong. Please try again.");

// Cards (39.9-39.15).
export const CARD_ANSWERED = msg("This card was already answered.");
export const CARD_CHANGED = msg("This card changed. Take another look.");
export const CARD_FAILED = msg("That didn't go through. Please try again.");
export const TOO_MANY_PROPOSALS = msg("That's a lot of time changes for one loan. Talk it over in the chat, then try again later.");
export const SHARE_LIMIT = msg("That's a lot of address updates for one loan. Try again later.");
export const UNDO_CLOSED = msg("This handoff can't be undone any more. If something's wrong, you can report it.");
export const DAMAGE_UNCONFIRMED = msg("{name} didn't confirm the handoff, so you can report damage 24 hours after it.");

// Requests and queue joins (39.15).
export const REQUEST_BLOCKED = msg("You can't ask to borrow this item.");
export const QUEUE_BLOCKED = msg("You can't join the queue for this item.");
export const TOO_MANY_JOINS = msg("You've joined the queue for this item too often. Please try again in a few days.");
export const REQUEST_CAP = msg(
  "This would start a new chat, and you've started a lot of new chats in the last 24 hours. Please try again later.",
);

// Block (39.6).
export const BLOCK_LIMIT = msg("You've blocked a lot of members. Unblock someone in Account settings first.");
export const BLOCK_SELF = msg("You can't block yourself.");
export const BLOCK_FAILED = msg("Couldn't block {name}. Please try again.");
export const UNBLOCK_FAILED = msg("Couldn't unblock {name}. Please try again.");
