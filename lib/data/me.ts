import "server-only";
import { isUuid, offerMsLeft, type Item, type Loan, type QueueEntry } from "@/lib/domain";
import { createClient } from "@/lib/supabase/server";
import { ITEM_COLUMNS as ITEM_JOIN, normaliseItem as toItem, type ItemRow } from "./item-rows";

// Reads scoped to the signed-in user. Each query filters on the session
// user's id itself (passed in by the page from getCurrentUser/requireUser,
// never from the client): RLS alone is wider than "mine" (queue_select also
// shows an owner the queue on their items), so it is the backstop, not the scope.

export interface MyQueueRow extends QueueEntry {
  item: Item | null; // null if the item was hidden by its owner
  /** 1-based place in the item's live line, or null when the database can't tell us yet. */
  position: number | null;
  line_length: number;
  /** Time left in an open 48h offer at request time (status "offered" only). */
  ms_left: number | null;
  /** An offer the user already claimed: their loan request is with the lender. */
  claimed: boolean;
}

function normaliseItem(row: ItemRow | null): Item | null {
  return row ? toItem(row) : null;
}

/**
 * The caller's place in an item's queue. Needs a SECURITY DEFINER function
 * (queue RLS hides other people's entries). Until the database session adds
 * it, this returns null and the UI says "In line" without a number.
 */
async function queuePosition(supabase: Awaited<ReturnType<typeof createClient>>, itemId: string) {
  const { data, error } = await supabase.rpc("queue_position", { p_item: itemId });
  if (error) return null;
  return typeof data === "number" ? data : null;
}

export async function getMyQueue(userId: string): Promise<MyQueueRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("queue_entries")
    .select(`id, item_id, user_id, status, offered_at, created_at, item:items(${ITEM_JOIN})`)
    .eq("user_id", userId)
    .in("status", ["waiting", "offered", "expired"])
    .order("created_at", { ascending: true });
  if (error) throw error;
  const rows = (data ?? []) as unknown as (QueueEntry & { item: Item | null })[];
  // Claiming an offer is a loan request; the entry stays "offered" until the lender answers.
  const offered = rows.filter((r) => r.status === "offered").map((r) => r.item_id);
  const requested = new Set<string>();
  if (offered.length > 0) {
    const { data: loans, error: loansError } = await supabase
      .from("loans")
      .select("item_id")
      .eq("borrower_id", userId)
      .eq("status", "requested")
      .in("item_id", offered);
    // Without this answer every claimed offer would show "Claim it" again: fail like the read above.
    if (loansError) throw loansError;
    for (const l of (loans ?? []) as { item_id: string }[]) requested.add(l.item_id);
  }
  const now = Date.now(); // request time: callers pass the id from getCurrentUser, which awaits connection() first
  return Promise.all(
    rows.map(async (r) => {
      const [position, length] = await Promise.all([
        r.status === "expired" ? Promise.resolve(null) : queuePosition(supabase, r.item_id),
        supabase.rpc("item_queue_length", { p_item: r.item_id }),
      ]);
      return {
        ...r,
        item: normaliseItem(r.item),
        position,
        line_length: typeof length.data === "number" ? length.data : 0,
        ms_left: r.status === "offered" && r.offered_at ? offerMsLeft(r.offered_at, now) : null,
        claimed: r.status === "offered" && requested.has(r.item_id),
      };
    }),
  );
}

export interface LoanWithParties extends Loan {
  item: Pick<Item, "id" | "title" | "category"> | null;
  borrower: { id: string; display_name: string } | null;
  lender: { id: string; display_name: string } | null;
}

const LOAN_SELECT =
  "id, item_id, borrower_id, lender_id, status, damage_note, damage_price, damage_waived, requested_at, item:items(id, title, category), borrower:profiles!loans_borrower_id_fkey(id, display_name), lender:profiles!loans_lender_id_fkey(id, display_name)";

function normaliseLoan(row: LoanWithParties): LoanWithParties {
  return {
    ...row,
    damage_price: Number(row.damage_price),
    due_at: row.due_at ?? null,
    due_agreed_at: row.due_agreed_at ?? null,
    due_proposal_at: row.due_proposal_at ?? null,
    due_proposed_by: row.due_proposed_by ?? null,
  };
}

/** The return time columns (supabase/18): the agreed time and when, the pending proposal and who made it. */
export const RETURN_TIME_COLUMNS = "due_at, due_agreed_at, due_proposal_at, due_proposed_by";

/**
 * Runs a loans read with the return time columns (supabase/18), and again
 * without them while 18 isn't applied (a column is missing: 42703). Loans
 * then have no return time.
 */
export async function withReturnTime<T>(
  read: (columns: string) => PromiseLike<{ data: T | null; error: { code?: string } | null }>,
  columns: string,
) {
  const res = await read(`${columns}, ${RETURN_TIME_COLUMNS}`);
  return res.error?.code === "42703" ? read(columns) : res;
}

/**
 * /lending: what the caller lent out. Approved loans are waiting for the
 * handoff; handed-off ones are with the borrower (waiting for the return check).
 */
export async function getLentLoans(userId: string): Promise<LoanWithParties[]> {
  const supabase = await createClient();
  const { data, error } = await withReturnTime(
    (cols) =>
      supabase
        .from("loans")
        .select(cols)
        .eq("lender_id", userId)
        .in("status", ["approved", "handed_off"])
        .order("requested_at", { ascending: false }),
    LOAN_SELECT,
  );
  if (error) throw error;
  return ((data ?? []) as unknown as LoanWithParties[]).map(normaliseLoan);
}

/**
 * The caller's conversations on /messages: every loan where they are borrower
 * or lender, from the request on (a request has a thread page with its card,
 * but no messages until it is approved). Declined and cancelled ones drop out.
 */
export async function getMyConversations(userId: string): Promise<LoanWithParties[]> {
  if (!isUuid(userId)) return []; // keeps the .or() filter string safe
  const supabase = await createClient();
  const { data, error } = await withReturnTime(
    (cols) =>
      supabase
        .from("loans")
        .select(cols)
        .or(`borrower_id.eq.${userId},lender_id.eq.${userId}`)
        .in("status", ["requested", "approved", "handed_off", "returned", "damaged"])
        .order("requested_at", { ascending: false }),
    LOAN_SELECT,
  );
  if (error) throw error;
  return ((data ?? []) as unknown as LoanWithParties[]).map(normaliseLoan);
}

/** Requests for the caller's items still waiting for an answer (the /profile link to /messages). */
export async function getWaitingRequests(userId: string): Promise<{ item_id: string | null; borrower_id: string | null }[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("loans").select("item_id, borrower_id").eq("lender_id", userId).eq("status", "requested");
  if (error) throw error;
  return (data ?? []) as { item_id: string | null; borrower_id: string | null }[];
}

export interface OfferOnMyItem {
  entryId: string;
  offeredAt: string | null;
  item: Pick<Item, "id" | "title">;
  person: { id: string; display_name: string } | null;
}

/**
 * Open queue offers on the caller's items (queue RLS lets an owner see who is
 * queued for their item). The owner can skip one that sits unanswered.
 */
export async function getOffersOnMyItems(userId: string): Promise<OfferOnMyItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("queue_entries")
    .select("id, offered_at, item:items!inner(id, title, owner_id), person:profiles!queue_entries_user_id_fkey(id, display_name)")
    .eq("status", "offered")
    .eq("item.owner_id", userId)
    .order("offered_at", { ascending: true });
  if (error) throw error;
  type Row = { id: string; offered_at: string | null; item: Pick<Item, "id" | "title">; person: OfferOnMyItem["person"] };
  return ((data ?? []) as unknown as Row[]).map((r) => ({ entryId: r.id, offeredAt: r.offered_at, item: r.item, person: r.person }));
}

export interface MyItem extends Item {
  /** A request, approval or handoff is open, so it can't be deleted (supabase/11). */
  openLoan: boolean;
}

/** All the caller's listings, taken-down (hidden) ones included. */
export async function getMyItems(userId: string): Promise<MyItem[]> {
  const supabase = await createClient();
  const [items, loans] = await Promise.all([
    supabase.from("items").select(ITEM_JOIN).eq("owner_id", userId).order("created_at", { ascending: false }),
    supabase.from("loans").select("item_id").eq("lender_id", userId).in("status", ["requested", "approved", "handed_off"]),
  ]);
  if (items.error) throw items.error;
  if (loans.error) throw loans.error;
  const open = new Set(((loans.data ?? []) as { item_id: string | null }[]).map((l) => l.item_id));
  return ((items.data ?? []) as ItemRow[]).map((row) => ({ ...normaliseItem(row)!, openLoan: open.has(row.id) }));
}

export interface MyEditableItem extends Item {
  /** The meeting address (supabase/23, item_locations: the owner's own rows), or null while none is set. */
  location: { address: string; lat: number; lng: number; wide: boolean } | null;
  /** A request, approval or handoff is open (supabase/11 refuses relisting during an approval or handoff). */
  openLoan: boolean;
}

/** One of the caller's own listings, taken-down ones included, for the edit page; null if it isn't theirs. Never cached (owner data). */
export async function getMyItem(itemId: string, userId: string): Promise<MyEditableItem | null> {
  if (!isUuid(itemId) || !isUuid(userId)) return null;
  const supabase = await createClient();
  const [res, loc, loans] = await Promise.all([
    supabase.from("items").select(ITEM_JOIN).eq("id", itemId).eq("owner_id", userId).maybeSingle(),
    supabase.from("item_locations").select("address, lat, lng, wide").eq("item_id", itemId).maybeSingle(),
    supabase
      .from("loans")
      .select("id")
      .eq("item_id", itemId)
      .eq("lender_id", userId)
      .in("status", ["requested", "approved", "handed_off"])
      .limit(1),
  ]);
  if (res.error) throw res.error;
  if (loc.error) throw loc.error;
  if (loans.error) throw loans.error;
  if (!res.data) return null;
  const l = loc.data as { address: string; lat: unknown; lng: unknown; wide: boolean } | null;
  return {
    ...normaliseItem(res.data as unknown as ItemRow)!,
    location: l ? { address: l.address, lat: Number(l.lat), lng: Number(l.lng), wide: l.wide } : null,
    openLoan: (loans.data ?? []).length > 0,
  };
}
