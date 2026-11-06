// Copy and validation shared by the /settings client forms and server actions.
// Copy: docs/copy-en.md 17.7 with the 39.16 changes (17.8 for the preview
// notice). The deleted/kept list mirrors public.delete_my_account()
// (supabase/13-loan-integrity.sql) plus the foreign keys of 26 and 27: blocks
// and read marks cascade, loan cards and conversations keep the row without
// the name, and a report keeps its copy of the reported message.
// All copy is English source strings (msg): translate where shown, t(PROFILE_SAVED).
// Field errors keep a {max} placeholder, filled with LIMITS[field] when shown.

import { msg } from "@/i18n/msg";

export const PREVIEW_ONLY = msg("Preview only: nothing was sent or saved yet.");

export const PROFILE_SAVED = msg("Profile saved.");
export const PROFILE_ERROR = msg("Couldn't save your changes. Please try again.");
export const BIO_PLACEHOLDER = msg("A line or two about you and the gear you like. Don't include contact details.");

export const DELETE_TEXT = msg(
  "Permanently delete your account. This can't be undone. You'll see exactly what is deleted and what is kept before you confirm.",
);
export const DELETE_DIALOG_BODY = msg("This can't be undone.");
export const DELETE_CONFIRM_LABEL = msg("Type DELETE to confirm.");
export const DELETED_HEADING = msg("What will be deleted");
export const DELETED_LIST = [
  msg("Your profile"),
  msg("All your items and their photos"),
  msg("Your place in any queues"),
  msg("Your pending and approved requests (they'll be closed automatically)"),
  msg("The text of messages you sent (replaced with \"[message removed]\"), except the copy kept with a report about one of them"),
  msg("The notes you wrote when requesting items"),
  msg("Your blocks, other members' blocks of you, and how far you've read in each chat"),
];
export const KEPT_HEADING = msg("What will be kept (no longer linked to you)");
export const KEPT_LIST = [
  msg(
    "Borrowing records: item name, dates, damage price, damage notes and status. If you still hold a borrowed item, the record stays open so the lender can close it, without your name.",
  ),
  msg("Loan cards in your chats (as borrowing records, without your name)"),
  msg("Messages the other person sent in your chats"),
  msg("Reports, and the copy of any message they point to"),
];
export const OPEN_LOANS_WARNING = msg(
  "You have items that are currently handed off. Finish those loans before deleting your account.",
);
/** Why deletion is blocked: the variant from the pre-check, or "any" when only the database said so. */
export const OPEN_LOANS = {
  lender: OPEN_LOANS_WARNING,
  borrower: msg(
    "You are borrowing an item that was handed off less than 30 days ago. Return it, or try again once 30 days have passed since the handoff.",
  ),
  any: msg(
    "A loan is still in progress. Lenders can delete their account once their items are back. Borrowers can delete theirs 30 days after the handoff.",
  ),
};
export type OpenLoansKind = keyof typeof OPEN_LOANS;
// The word people type; not translated (the confirm label and hint name it literally).
export const DELETE_CONFIRM_WORD = "DELETE";
/** True when the typed word is DELETE. NFKC first, so full-width ＤＥＬＥＴＥ from a Japanese or Chinese keyboard counts. */
export const isDeleteWord = (typed: unknown) => typeof typed === "string" && typed.normalize("NFKC") === DELETE_CONFIRM_WORD;
export const DELETE_MISMATCH = msg("Type DELETE exactly as shown to continue.");
export const DELETE_ERROR = msg("Couldn't delete your account. Please try again.");
// A delete that stopped part-way, after prepare_account_deletion (pre-G SQL 20) ran:
// it closed open requests and loans and took the listings down. Safe to try again.
/** No photos removed; the user had listings. */
export const DELETE_PREPARED_ERROR = msg(
  "Your account wasn't deleted. Any open requests and loans were closed, and your listings are taken down. It's safe to try again.",
);
/** No photos removed; the user had no listings. */
export const DELETE_PREPARED_NO_LISTINGS_ERROR = msg("Your account wasn't deleted. Any open requests and loans were closed. It's safe to try again.");
/** Photos were removed too (that can't be undone). */
export const DELETE_PREPARED_PHOTOS_ERROR = msg(
  "Your account wasn't deleted. Any open requests and loans were closed, and your listings are taken down without their photos. It's safe to try again. To relist a listing, add photos to it first.",
);
// The older path (before that function exists) closes no loans: it only takes available listings down.
/** Listings taken down, no photos removed. */
export const DELETE_RETRY_ERROR = msg("Your account wasn't deleted yet. Your listings are taken down for now, so it's safe to try again.");
/** Photos removed too. */
export const DELETE_RETRY_PHOTOS_ERROR = msg(
  "Your account wasn't deleted yet. Your listings are taken down and their photos were removed. It's safe to try again. To relist a listing, add photos to it first.",
);

export const LIMITS = { display_name: 60, city: 80, bio: 500 } as const;

export interface ProfileValues {
  display_name: string;
  city: string;
  bio: string;
}

export type ProfileErrors = Partial<Record<keyof ProfileValues, string>>;

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Trims, then checks lengths. Accepts unknown input so server actions can reuse it on untrusted data. */
export function validateProfile(input: unknown): { values: ProfileValues; errors: ProfileErrors } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const values: ProfileValues = {
    display_name: text(raw.display_name),
    city: text(raw.city),
    bio: text(raw.bio),
  };
  const errors: ProfileErrors = {};
  if (!values.display_name) errors.display_name = msg("Please enter a display name.");
  else if (values.display_name.length > LIMITS.display_name)
    errors.display_name = msg("Display name can be at most {max} characters.");
  if (values.city.length > LIMITS.city) errors.city = msg("City can be at most {max} characters.");
  if (values.bio.length > LIMITS.bio) errors.bio = msg("Bio can be at most {max} characters.");
  return { values, errors };
}
