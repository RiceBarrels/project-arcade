import "server-only";
import type { ThreadMessage } from "@/components/messages/types";
import { isUuid, type LoanStatus } from "@/lib/domain";
import { withReturnTime } from "@/lib/data/me";
import { createClient } from "@/lib/supabase/server";

// Reads for in-site messages. RLS limits loans and messages to the two parties
// of a loan; the thread's loan is also filtered on the session user's id, and
// its messages are only shown when that loan was found. Nothing here takes a
// user id from the client.

/**
 * Messages of one loan, oldest first. supabase/05-messages-and-deletion.sql may
 * not have run yet (no messages table), so any error means "no messages".
 */
export async function getMessages(loanId: string): Promise<ThreadMessage[]> {
  if (!isUuid(loanId)) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("messages")
      .select("id, loan_id, sender_id, body, created_at")
      .eq("loan_id", loanId)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true });
    if (error || !data) return [];
    return data as ThreadMessage[];
  } catch {
    return [];
  }
}

/**
 * item_title snapshots (added in 05) for the given loans, keyed by loan id.
 * getMyConversations() doesn't select the column, so the list page reads it
 * here. Before 05 runs (no column) or on any error this is empty and callers
 * fall back to the joined item's title.
 */
export async function getLoanItemTitles(loanIds: string[]): Promise<Map<string, string>> {
  const ids = loanIds.filter(isUuid);
  if (ids.length === 0) return new Map();
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("loans").select("id, item_title").in("id", ids);
    if (error || !data) return new Map();
    const rows = data as unknown as { id: string; item_title: string | null }[];
    return new Map(rows.flatMap((r) => (r.item_title ? [[r.id, r.item_title] as const] : [])));
  } catch {
    return new Map();
  }
}

export interface ThreadLoan {
  id: string;
  status: LoanStatus;
  requested_at: string;
  damage_price: number;
  damage_waived: boolean;
  /** Return time, ISO (supabase/18): the agreed time and when, the pending proposal and who made it; all null before 18 runs. */
  due_at: string | null;
  due_agreed_at: string | null;
  due_proposal_at: string | null;
  due_proposed_by: string | null;
  /** Snapshot of the item title (added in 05); null before 05 runs. */
  item_title: string | null;
  borrower_id: string | null;
  lender_id: string | null;
  item: { id: string; title: string; category: string } | null;
  borrower: { id: string; display_name: string } | null;
  lender: { id: string; display_name: string } | null;
}

const LOAN_BASE =
  "id, status, requested_at, damage_price, damage_waived, borrower_id, lender_id, item:items(id, title, category), borrower:profiles!loans_borrower_id_fkey(id, display_name), lender:profiles!loans_lender_id_fkey(id, display_name)";

/** One loan the caller (userId, from the session) is a party of, or null. */
export async function getThreadLoan(loanId: string, userId: string): Promise<ThreadLoan | null> {
  if (!isUuid(loanId) || !isUuid(userId)) return null;
  const supabase = await createClient();
  const load = async (select: string) => {
    const { data, error } = await withReturnTime(
      (cols) => supabase.from("loans").select(cols).eq("id", loanId).or(`borrower_id.eq.${userId},lender_id.eq.${userId}`).maybeSingle(),
      select,
    );
    return { data: data as unknown as Partial<ThreadLoan> | null, error };
  };
  let res = await load(`${LOAN_BASE}, item_title`);
  // Before 05 runs there is no item_title column; retry without it.
  if (res.error) res = await load(LOAN_BASE);
  if (res.error) throw res.error;
  if (!res.data) return null;
  const row = { item_title: null, due_at: null, due_agreed_at: null, due_proposal_at: null, due_proposed_by: null, ...res.data } as ThreadLoan;
  return { ...row, damage_price: Number(row.damage_price) };
}

/**
 * A loan's meeting address for its borrower or lender (supabase/23,
 * loan_meeting_place, with the viewer's session): the copy taken at approval,
 * only while the loan is approved or handed off. null for anything else (no
 * address set, another status, not a party). Request time; never cached.
 */
export async function getMeetingPlace(loanId: string): Promise<string | null> {
  if (!isUuid(loanId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("loan_meeting_place", { p_loan: loanId });
  if (error) return null;
  const row = (Array.isArray(data) ? data[0] : data) as { address?: unknown } | null | undefined;
  return typeof row?.address === "string" ? row.address : null;
}

/** The current meeting address of one of the viewer's own listings (item_locations: owner rows only), or null. */
export async function getMyListingAddress(itemId: string): Promise<string | null> {
  if (!isUuid(itemId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("item_locations").select("address").eq("item_id", itemId).maybeSingle();
  if (error) return null;
  const address = (data as { address?: unknown } | null)?.address;
  return typeof address === "string" ? address : null;
}

/** The same address, ignoring case and spacing (as set_item_location compares them). */
export const sameAddress = (a: string, b: string) =>
  a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();
