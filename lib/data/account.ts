import "server-only";
import { isUuid } from "@/lib/domain";
import { createClient } from "@/lib/supabase/server";

// Account-level reads for /settings. Reads cookies (runtime data), so callers
// must sit inside a <Suspense> boundary or a Server Action.

/** Why the account can't be deleted yet, if a loan stands in the way; "unknown" when the check itself failed. */
export type LoanBlock = "lender" | "borrower" | "unknown";

const BORROWER_WAIT_MS = 30 * 24 * 3_600_000;

/**
 * The rule in public.delete_my_account() (supabase/13): refused while one of
 * the user's own items is handed off, or while they borrow an item handed off
 * less than 30 days ago. Lender first, since that one has no wait to sit out.
 * Filtered on the user's own id (RLS is the backstop). Fails closed: any
 * error is "unknown", so the delete action stops before touching photos; the
 * settings page shows no warning for it and lets the action decide.
 */
export async function loanBlock(userId: string): Promise<LoanBlock | null> {
  if (!isUuid(userId)) return "unknown"; // keeps the .or() filter string safe
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("loans")
      .select("lender_id, handed_off_at")
      .eq("status", "handed_off")
      .or(`borrower_id.eq.${userId},lender_id.eq.${userId}`);
    if (error || !data) return "unknown";
    const rows = data as { lender_id: string | null; handed_off_at: string | null }[];
    if (rows.some((l) => l.lender_id === userId)) return "lender";
    const now = Date.now(); // request time: the id comes from getCurrentUser, which awaits connection() first
    // No handoff time recorded counts as recent: the database refuses it too.
    if (rows.some((l) => !l.handed_off_at || now - Date.parse(l.handed_off_at) < BORROWER_WAIT_MS)) return "borrower";
    return null;
  } catch {
    return "unknown";
  }
}
