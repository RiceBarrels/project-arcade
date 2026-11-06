import "server-only";
import type { PostgrestError } from "@supabase/supabase-js";
import type { CardActionName, CardLoan, CardOffer, CardRole, LoanCard } from "@/components/messages/types";
import type { createClient } from "@/lib/supabase/server";

// The loan and queue moves behind card buttons (cardAction, components/messages/actions.ts).
// Each update is filtered on the caller's own role (lender_id or borrower_id =
// uid, S2 a) and on the status of the card's own stage (D7, integrity M5),
// never on today's two-status filter; zero rows means "not yours, or it
// changed". The database holds every rule; these only aim the write.

type Supabase = Awaited<ReturnType<typeof createClient>>;

export interface MoveInput {
  card: LoanCard;
  loan: CardLoan | null;
  offer: CardOffer | null;
  /** The caller's role on the card (lib/cards.ts). */
  role: CardRole;
  userId: string;
  /** approve, counter, change, propose_time: the checked ISO time. got_it, accept_time: the database's own string. */
  dueAt: string | null;
  /** check_damaged: the checked note. */
  note: string | null;
}

/** error: the database's refusal; matched: false when a filtered update found no row. */
export type MoveResult = { error: PostgrestError | null; matched: boolean };

async function update(q: PromiseLike<{ data: unknown[] | null; error: PostgrestError | null }>): Promise<MoveResult> {
  const { data, error } = await q;
  return { error, matched: !error && (data?.length ?? 0) > 0 };
}
async function rpc(q: PromiseLike<{ error: PostgrestError | null }>): Promise<MoveResult> {
  const { error } = await q;
  return { error, matched: !error };
}

/** One move, once. */
function moveOnce(supabase: Supabase, action: CardActionName, m: MoveInput): Promise<MoveResult> {
  const loans = () => supabase.from("loans");
  const loanId = m.loan?.id ?? m.card.loan_id ?? "";
  const party = m.role === "lender" ? "lender_id" : "borrower_id";
  switch (action) {
    case "approve":
      return update(
        loans()
          .update({ status: "approved", due_proposal_at: m.dueAt })
          .eq("id", loanId)
          .eq("lender_id", m.userId)
          .eq("status", "requested")
          .select("id"),
      );
    case "decline":
      return update(loans().update({ status: "declined" }).eq("id", loanId).eq("lender_id", m.userId).eq("status", "requested").select("id"));
    case "withdraw":
      return update(loans().update({ status: "cancelled" }).eq("id", loanId).eq("borrower_id", m.userId).eq("status", "requested").select("id"));
    case "got_it":
      return rpc(supabase.rpc("confirm_handoff", { p_loan: loanId, p_due_at: m.dueAt }));
    case "hand_over":
      return update(loans().update({ status: "handed_off" }).eq("id", loanId).eq("lender_id", m.userId).eq("status", "approved").select("id"));
    case "cancel":
      return update(loans().update({ status: "cancelled" }).eq("id", loanId).eq(party, m.userId).eq("status", "approved").select("id"));
    case "accept_time":
      return rpc(supabase.rpc("accept_return_time", { p_loan: loanId, p_due_at: m.dueAt }));
    case "counter":
    case "change":
      // The proposal this card shows must still be the pending one (S2 b).
      return update(
        loans()
          .update({ due_proposal_at: m.dueAt })
          .eq("id", loanId)
          .eq(party, m.userId)
          .eq("status", m.loan?.status ?? "approved")
          .eq("due_proposal_at", m.card.due_at ?? "")
          .select("id"),
      );
    case "propose_time":
      return update(
        loans()
          .update({ due_proposal_at: m.dueAt })
          .eq("id", loanId)
          .eq(party, m.userId)
          .eq("status", m.loan?.status ?? "approved")
          .is("due_proposal_at", null)
          .select("id"),
      );
    case "share_address":
      return rpc(supabase.rpc("share_meeting_place", { p_loan: loanId }));
    case "returned":
      // The database sets the time itself (27: forced to now()).
      return update(
        loans()
          .update({ borrower_returned_at: new Date().toISOString() })
          .eq("id", loanId)
          .eq("borrower_id", m.userId)
          .eq("status", "handed_off")
          .is("borrower_returned_at", null)
          .select("id"),
      );
    case "undo_handoff":
      // 27 checks who may undo and for how long; with the lender's block in place it ends the loan instead (F2(2)).
      return update(
        loans()
          .update({ status: "approved" })
          .eq("id", loanId)
          .eq(party, m.userId)
          .eq("status", "handed_off")
          .is("borrower_returned_at", null)
          .select("id"),
      );
    case "check_ok":
      return update(loans().update({ status: "returned" }).eq("id", loanId).eq("lender_id", m.userId).eq("status", "handed_off").select("id"));
    case "check_damaged":
      return update(
        loans()
          .update({ status: "damaged", damage_note: m.note })
          .eq("id", loanId)
          .eq("lender_id", m.userId)
          .eq("status", "handed_off")
          .select("id"),
      );
    case "not_back":
      return update(
        loans()
          .update({ borrower_returned_at: null })
          .eq("id", loanId)
          .eq("lender_id", m.userId)
          .eq("status", "handed_off")
          .not("borrower_returned_at", "is", null)
          .select("id"),
      );
    case "pass":
      return update(
        supabase
          .from("queue_entries")
          .update({ status: "cancelled" })
          .eq("id", m.card.queue_entry_id ?? "")
          .eq("user_id", m.userId)
          .eq("status", "offered")
          .select("id"),
      );
    case "skip":
      return rpc(supabase.rpc("skip_offer", { p_entry: m.card.queue_entry_id }));
  }
}

/** One move, retried once when Postgres aborted it as a deadlock (D37). */
export async function runMove(supabase: Supabase, action: CardActionName, m: MoveInput): Promise<MoveResult> {
  const first = await moveOnce(supabase, action, m);
  if (first.error?.code !== "40P01") return first;
  return moveOnce(supabase, action, m);
}

// ---- Cache tags per action (S3): today's tags for the same move, so the item
// page, the catalogue, /lending and the public profiles stay as fresh as now.
// A move that changes nothing cached (the return mark, an address share) tags
// nothing, so it doesn't re-render the chat page either.

interface TagInput {
  itemId: string | null;
  lenderId: string | null;
  borrowerId: string | null;
}
const itemTag = (r: TagInput) => (r.itemId ? [`item:${r.itemId}`] : []);
const ownerTag = (r: TagInput) => (r.lenderId ? [`owner:${r.lenderId}`] : []);
const profileTags = (r: TagInput) => [r.lenderId, r.borrowerId].flatMap((id) => (id ? [`profile:${id}`] : []));

/** Status moves of a loan: as answerRequest did (items, item, the lender's /lending). */
const statusMove = (r: TagInput) => ["items", ...itemTag(r), ...ownerTag(r)];

export const MOVE_TAGS: Record<CardActionName, (r: TagInput) => string[]> = {
  approve: statusMove,
  decline: statusMove,
  hand_over: statusMove,
  cancel: statusMove,
  // The borrower's moves: cancelMyRequest tagged items and the item; the lender's /lending lists by status too.
  withdraw: statusMove,
  got_it: statusMove,
  undo_handoff: statusMove,
  // Return times (proposeReturnTime, acceptReturnTime): the item page shows the return time.
  accept_time: itemTag,
  counter: itemTag,
  change: itemTag,
  propose_time: itemTag,
  // closeLoan: the item's status and both people's public counts change.
  check_ok: (r) => [...statusMove(r), ...profileTags(r)],
  check_damaged: (r) => [...statusMove(r), ...profileTags(r)],
  // Nothing cached shows these.
  returned: () => [],
  not_back: () => [],
  share_address: () => [],
  // updateQueueEntry("pass") and skipOffer: the queue length on the item and the catalogue.
  pass: (r) => ["items", ...itemTag(r)],
  skip: (r) => ["items", ...itemTag(r)],
};
