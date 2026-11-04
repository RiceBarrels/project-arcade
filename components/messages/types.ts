import { msg } from "@/i18n/msg";
import type { LoanStatus } from "@/lib/domain";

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

/** One row of public.messages. sender_id null = the sender deleted their account. */
export interface ThreadMessage {
  id: string;
  loan_id: string;
  sender_id: string | null;
  body: string;
  created_at: string;
}

/** Everything the thread view needs, from either the database or lib/mock-messages.ts. */
export interface ThreadData {
  loanId: string;
  status: LoanStatus;
  itemTitle: string;
  itemCategory: string | null;
  /** The signed-in viewer (the sample borrower in preview). */
  myId: string;
  /** The other side of the loan; null when their account was deleted. */
  other: { id: string; display_name: string } | null;
  messages: ThreadMessage[];
  /**
   * The meeting address the lender shared when approving (supabase/23,
   * loan_meeting_place): only while the loan is approved or handed off; null
   * otherwise, or when the listing had none. Text only, never a point.
   */
  meetingAddress: string | null;
  /** Lender only: the listing's address has changed since it was shared ("Share updated address"). */
  meetingAddressChanged: boolean;
  /**
   * Lender only: the loan is approved or handed off and nothing was shared yet (it was approved while the
   * listing had no meeting address), but the listing has one now. Sharing it (share_meeting_place)
   * makes the loan's copy.
   */
  canShareMeetingAddress: boolean;
}

export const MESSAGE_MAX = 2000;
// English source strings: translate where shown, t(DELETED_ACCOUNT).
export const DELETED_ACCOUNT = msg("Deleted account");
export const DELETED_ITEM = msg("(deleted item)");
