import "server-only";
import { cache } from "react";
import type {
  BlockedMember,
  BlockRisk,
  CardKind,
  CardLoan,
  CardOffer,
  CardOutcome,
  ConversationPage,
  ConversationSummary,
  ConversationView,
  FeedDelta,
  FeedPage,
  FeedPoll,
  LoanCard,
  MeetingInfo,
  NewConversationView,
  Person,
  SendState,
  StartState,
  TextMessage,
  TimelineItem,
  UnreadSummary,
} from "@/components/messages/types";
import { blockRisks } from "@/lib/cards";
import { isUuid, LOAN_WINDOW_BEFORE, LOAN_WINDOW_MAX, MESSAGES_PAGE, type ItemStatus, type LoanStatus, type QueueStatus } from "@/lib/domain";
import { createClient } from "@/lib/supabase/server";

// Reads for chats and loan cards (supabase/26-28), server-only, with the
// visitor's own session: RLS limits every row to the two members of a
// conversation (and loans to their parties). Nothing here takes a user id from
// the client; callers pass the id from getCurrentUser. Errors throw (an outage
// is not "no messages"), except the meeting address, which is simply absent.
//
// One snapshot per read (F7): the conversation's last_seq L is read first and
// both the messages and the loan_cards queries are bounded by seq <= L (and
// changed_seq <= L). Every row up to L has committed by the time L is visible
// (_next_seq holds the conversation row lock until commit), so a later poll
// with ?after=L can never skip a row that committed late.

type Supabase = Awaited<ReturnType<typeof createClient>>;

const MESSAGE_COLS = "id, conversation_id, seq, sender_id, body, loan_id, client_id, created_at";
const CARD_COLS =
  "id, conversation_id, seq, changed_seq, kind, loan_id, queue_entry_id, item_id, item_title, from_id, due_at, outcome, outcome_by, outcome_at, created_at";
const LOAN_COLS =
  "id, status, lender_id, borrower_id, item_id, item_title, damage_price, damage_waived, due_at, due_agreed_at, due_proposal_at, due_proposed_by, approved_at, handed_off_at, handed_off_by, borrower_returned_at, damage_note, item:items(category, status, currency)";
const ENTRY_COLS =
  "id, status, offered_at, user_id, item:items(id, title, status, category, currency, damage_price, damage_waived, owner_id)";

/** Polls that would bring more than this many new items get a fresh newest page instead (FeedDelta.reset). */
const DELTA_MAX = 200;

const num = (v: unknown) => (typeof v === "number" ? v : Number(v));

interface MessageRow {
  id: string;
  conversation_id: string;
  seq: number | string;
  sender_id: string | null;
  body: string;
  loan_id: string | null;
  client_id: string | null;
  created_at: string;
}

/** A text as the viewer may see it: a removed text carries no body; client_id only on your own rows (M7). */
function toText(r: MessageRow, userId: string): TextMessage {
  const removed = r.sender_id === null;
  return {
    id: r.id,
    conversation_id: r.conversation_id,
    seq: num(r.seq),
    sender_id: r.sender_id,
    body: removed ? "" : r.body,
    loan_id: r.loan_id,
    client_id: r.sender_id === userId ? r.client_id : null,
    created_at: r.created_at,
    removed,
  };
}

type CardRow = Omit<LoanCard, "seq" | "changed_seq"> & { seq: number | string; changed_seq: number | string | null };
function toCard(r: CardRow): LoanCard {
  return { ...r, seq: num(r.seq), changed_seq: r.changed_seq === null ? null : num(r.changed_seq) };
}

const seqOf = (i: TimelineItem) => (i.type === "text" ? i.message.seq : i.card.seq);

/** The conversation's newest seq and its members, or null when it isn't the caller's (RLS) or doesn't exist. */
async function conversationHead(supabase: Supabase, id: string) {
  const { data, error } = await supabase.from("conversations").select("id, user_lo, user_hi, last_seq").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as { id: string; user_lo: string | null; user_hi: string | null; last_seq: number | string };
  return { id: row.id, userLo: row.user_lo, userHi: row.user_hi, lastSeq: num(row.last_seq) };
}

interface Range {
  /** seq <= upTo (F7). */
  upTo: number;
  /** seq < before (older pages). */
  before?: number;
  /** seq > after (polls). */
  after?: number;
  /** seq >= from (the ?loan= window). */
  from?: number;
  limit: number;
  /** Oldest first or newest first. */
  ascending: boolean;
}

/** One range of the timeline from both tables, merged by seq and cut to `limit`. `more`: rows beyond the cut exist. */
async function readRange(supabase: Supabase, conversationId: string, userId: string, r: Range) {
  const build = (table: "messages" | "loan_cards", cols: string) => {
    let q = supabase.from(table).select(cols).eq("conversation_id", conversationId).lte("seq", r.upTo);
    if (r.before !== undefined) q = q.lt("seq", r.before);
    if (r.after !== undefined) q = q.gt("seq", r.after);
    if (r.from !== undefined) q = q.gte("seq", r.from);
    return q.order("seq", { ascending: r.ascending }).limit(r.limit);
  };
  const [m, c] = await Promise.all([build("messages", MESSAGE_COLS), build("loan_cards", CARD_COLS)]);
  if (m.error) throw m.error;
  if (c.error) throw c.error;
  const texts = (m.data as unknown as MessageRow[]).map((row): TimelineItem => ({ type: "text", message: toText(row, userId) }));
  const cards = (c.data as unknown as CardRow[]).map((row): TimelineItem => ({ type: "card", card: toCard(row) }));
  const merged = [...texts, ...cards].sort((a, b) => (r.ascending ? seqOf(a) - seqOf(b) : seqOf(b) - seqOf(a)));
  const more = texts.length === r.limit || cards.length === r.limit || merged.length > r.limit;
  return { items: merged.slice(0, r.limit), more };
}

/** The newest page, oldest first, with the cursor for the page before it. */
async function newestWindow(supabase: Supabase, conversationId: string, userId: string, upTo: number, limit = MESSAGES_PAGE) {
  const { items, more } = await readRange(supabase, conversationId, userId, { upTo, limit, ascending: false });
  items.reverse();
  return { items, olderCursor: more && items.length > 0 ? seqOf(items[0]) : null };
}

/**
 * The ?loan= window (S5): from LOAN_WINDOW_BEFORE items before that loan's newest card through to the
 * newest item, if that is at most LOAN_WINDOW_MAX items; otherwise null (the newest page opens and the
 * open-loans strip has the card).
 */
async function loanWindow(supabase: Supabase, conversationId: string, userId: string, upTo: number, loanId: string) {
  const { data, error } = await supabase
    .from("loan_cards")
    .select("seq")
    .eq("conversation_id", conversationId)
    .eq("loan_id", loanId)
    .lte("seq", upTo)
    .order("seq", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const from = num((data as { seq: number | string }).seq);
  const tail = await readRange(supabase, conversationId, userId, { upTo, from, limit: LOAN_WINDOW_MAX + 1, ascending: true });
  if (tail.more) return null;
  const head = await readRange(supabase, conversationId, userId, { upTo, before: from, limit: LOAN_WINDOW_BEFORE, ascending: false });
  head.items.reverse();
  const items = [...head.items, ...tail.items];
  return { items, olderCursor: head.more && items.length > 0 ? seqOf(items[0]) : null };
}

/** Open cards of the conversation, whatever the window (S12 b). Address updates are posted locked, so never here. */
async function openCards(supabase: Supabase, conversationId: string, upTo: number) {
  const { data, error } = await supabase
    .from("loan_cards")
    .select(CARD_COLS)
    .eq("conversation_id", conversationId)
    .is("outcome", null)
    .lte("seq", upTo)
    .order("seq", { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data as unknown as CardRow[]).map(toCard);
}

/** Cards locked after `after` that are older than it (newer ones come as items). */
async function changedCards(supabase: Supabase, conversationId: string, after: number, upTo: number) {
  const { data, error } = await supabase
    .from("loan_cards")
    .select(CARD_COLS)
    .eq("conversation_id", conversationId)
    .gt("changed_seq", after)
    .lte("changed_seq", upTo)
    .lte("seq", after)
    .limit(500);
  if (error) throw error;
  return (data as unknown as CardRow[]).map(toCard);
}

interface LoanRow {
  id: string;
  status: LoanStatus;
  lender_id: string | null;
  borrower_id: string | null;
  item_id: string | null;
  item_title: string;
  damage_price: number | string;
  damage_waived: boolean;
  due_at: string | null;
  due_agreed_at: string | null;
  due_proposal_at: string | null;
  due_proposed_by: string | null;
  approved_at: string | null;
  handed_off_at: string | null;
  handed_off_by: string | null;
  borrower_returned_at: string | null;
  damage_note: string | null;
  item: { category: string; status: ItemStatus; currency: string } | null;
}

/** The loans behind cards, with the two facts read from their cards (who undid a handoff, F3; a return mark ever, F13). */
export async function getCardLoans(loanIds: string[]): Promise<Record<string, CardLoan>> {
  const ids = [...new Set(loanIds.filter(isUuid))];
  if (ids.length === 0) return {};
  const supabase = await createClient();
  const [loans, facts] = await Promise.all([
    supabase.from("loans").select(LOAN_COLS).in("id", ids),
    supabase
      .from("loan_cards")
      .select("loan_id, kind, outcome, outcome_by")
      .in("loan_id", ids)
      .or("kind.eq.return_check,and(kind.eq.out,outcome.in.(undone,undone_blocked))"),
  ]);
  if (loans.error) throw loans.error;
  if (facts.error) throw facts.error;
  const undone = new Map<string, string[]>();
  const marked = new Set<string>();
  for (const f of facts.data as unknown as { loan_id: string; kind: CardKind; outcome: string | null; outcome_by: string | null }[]) {
    if (f.kind === "return_check") marked.add(f.loan_id);
    else if (f.outcome_by) undone.set(f.loan_id, [...(undone.get(f.loan_id) ?? []), f.outcome_by]);
  }
  const out: Record<string, CardLoan> = {};
  for (const l of loans.data as unknown as LoanRow[]) {
    const { item, ...rest } = l;
    out[l.id] = {
      ...rest,
      damage_price: num(l.damage_price),
      item_category: item?.category ?? null,
      item_status: item?.status ?? null,
      item_currency: item?.currency ?? null,
      undone_by: undone.get(l.id) ?? [],
      return_marked: marked.has(l.id),
    };
  }
  return out;
}

interface EntryRow {
  id: string;
  status: QueueStatus;
  offered_at: string | null;
  user_id: string;
  item: {
    id: string;
    title: string;
    status: ItemStatus;
    category: string;
    currency: string;
    damage_price: number | string;
    damage_waived: boolean;
    owner_id: string;
  } | null;
}

/** The queue entries behind queue_offer cards. A hidden item reads as null for the waiter (items RLS, D39). */
export async function getCardOffers(cards: LoanCard[]): Promise<Record<string, CardOffer>> {
  const posters = new Map(cards.flatMap((c) => (c.queue_entry_id ? [[c.queue_entry_id, c.from_id] as const] : [])));
  const ids = [...posters.keys()].filter(isUuid);
  if (ids.length === 0) return {};
  const supabase = await createClient();
  const { data, error } = await supabase.from("queue_entries").select(ENTRY_COLS).in("id", ids);
  if (error) throw error;
  const out: Record<string, CardOffer> = {};
  for (const e of data as unknown as EntryRow[]) {
    const item = e.item;
    out[e.id] = {
      entry_id: e.id,
      status: e.status,
      offered_at: e.offered_at,
      user_id: e.user_id,
      // The card's poster is the owner (queue_cards) when the item can't be read.
      owner_id: item?.owner_id ?? posters.get(e.id) ?? null,
      item: item
        ? {
            id: item.id,
            title: item.title,
            status: item.status,
            category: item.category,
            currency: item.currency,
            damage_price: num(item.damage_price),
            damage_waived: item.damage_waived,
          }
        : null,
    };
  }
  return out;
}

/** The same address, ignoring case and spacing (as set_item_location compares them). */
const sameAddress = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

/**
 * Meeting facts per loan (1.14), read live: the shared address while approved or handed off
 * (loan_meeting_place); for the lender also the listing's current address (item_locations, owner rows
 * only) for open requests (acceptShares) and open loans (listingAddressChanged, canShare, shareAddress).
 */
export async function getMeetingPlaces(loans: CardLoan[], userId: string): Promise<Record<string, MeetingInfo>> {
  const relevant = loans.filter((l) => l.status === "requested" || l.status === "approved" || l.status === "handed_off");
  if (relevant.length === 0) return {};
  const supabase = await createClient();
  const lenderItems = [...new Set(relevant.filter((l) => l.lender_id === userId && l.item_id).map((l) => l.item_id!))];
  const [shared, listing] = await Promise.all([
    Promise.all(
      relevant
        .filter((l) => l.status !== "requested")
        .map(async (l) => {
          const { data, error } = await supabase.rpc("loan_meeting_place", { p_loan: l.id });
          if (error) return [l.id, null] as const;
          const row = (Array.isArray(data) ? data[0] : data) as { address?: unknown } | null | undefined;
          return [l.id, typeof row?.address === "string" ? row.address : null] as const;
        }),
    ),
    lenderItems.length === 0
      ? Promise.resolve(new Map<string, string>())
      : supabase
          .from("item_locations")
          .select("item_id, address")
          .in("item_id", lenderItems)
          .then(({ data, error }) => {
            if (error || !data) return new Map<string, string>();
            return new Map((data as { item_id: string; address: string | null }[]).flatMap((r) => (r.address ? [[r.item_id, r.address] as const] : [])));
          }),
  ]);
  const sharedBy = new Map(shared);
  const out: Record<string, MeetingInfo> = {};
  for (const l of relevant) {
    const lender = l.lender_id === userId;
    const address = sharedBy.get(l.id) ?? null;
    const current = lender && l.item_id ? (listing.get(l.item_id) ?? null) : null;
    const open = l.status !== "requested";
    const listingAddressChanged = lender && open && address !== null && current !== null && !sameAddress(address, current);
    const canShare = lender && open && address === null && current !== null;
    out[l.id] = {
      address,
      acceptShares: lender && l.status === "requested" ? current : null,
      listingAddressChanged,
      canShare,
      shareAddress: listingAddressChanged || canShare ? current : null,
    };
  }
  return out;
}

/** Loans, offers and meeting facts for a set of cards. */
async function cardContext(cards: LoanCard[], userId: string) {
  const loanIds = cards.flatMap((c) => (c.loan_id ? [c.loan_id] : []));
  const [loans, offers] = await Promise.all([getCardLoans(loanIds), getCardOffers(cards)]);
  const meeting = await getMeetingPlaces(Object.values(loans), userId);
  return { loans, offers, meeting };
}

const cardsOf = (items: TimelineItem[]) => items.flatMap((i) => (i.type === "card" ? [i.card] : []));

/** conversation_state: whether the caller can send here. null = not a member (or unknown id). */
async function sendState(supabase: Supabase, conversationId: string): Promise<SendState | null> {
  const { data, error } = await supabase.rpc("conversation_state", { p_conversation: conversationId });
  if (error) throw error;
  const reason = ((Array.isArray(data) ? data[0] : data) as { reason?: string } | null)?.reason;
  if (reason === "ok" || reason === "you_blocked" || reason === "unavailable" || reason === "deleted" || reason === "adult_only") return reason;
  return null;
}

/** A member's public name (profiles are world-readable), or null when the account is gone. */
async function person(supabase: Supabase, id: string | null): Promise<Person | null> {
  if (!id) return null;
  const { data, error } = await supabase.from("profiles").select("id, display_name").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Person | null) ?? null;
}

/**
 * One chat for its page: the newest page (or the ?loan= window), the open cards and everything they
 * point to, the send state and the caller's read mark. null when it isn't the caller's chat.
 */
export async function getConversationView(conversationId: string, me: Person, loanId: string | null = null): Promise<ConversationView | null> {
  if (!isUuid(conversationId)) return null;
  const supabase = await createClient();
  const head = await conversationHead(supabase, conversationId);
  if (!head || (head.userLo !== me.id && head.userHi !== me.id)) return null;
  const otherId = head.userLo === me.id ? head.userHi : head.userLo;
  const focus = loanId && isUuid(loanId) ? loanId : null;
  const [window, open, state, other, read] = await Promise.all([
    (focus ? loanWindow(supabase, conversationId, me.id, head.lastSeq, focus) : Promise.resolve(null)).then(
      (w) => w ?? newestWindow(supabase, conversationId, me.id, head.lastSeq),
    ),
    openCards(supabase, conversationId, head.lastSeq),
    sendState(supabase, conversationId),
    person(supabase, otherId),
    supabase.from("conversation_reads").select("last_read_seq").eq("conversation_id", conversationId).eq("user_id", me.id).maybeSingle(),
  ]);
  if (state === null) return null;
  if (read.error) throw read.error;
  const ctx = await cardContext([...cardsOf(window.items), ...open], me.id);
  return {
    id: conversationId,
    me,
    other,
    state,
    items: window.items,
    openCards: open,
    olderCursor: window.olderCursor,
    newestSeq: head.lastSeq,
    lastReadSeq: num((read.data as { last_read_seq?: number | string } | null)?.last_read_seq ?? 0),
    ...ctx,
    focusLoanId: focus,
    renderedAt: Date.now(), // request time: callers have the user from getCurrentUser (connection() first)
  };
}

/** GET ?before=<seq>: an older page. null when it isn't the caller's chat. */
export async function getFeedPage(conversationId: string, userId: string, before: number): Promise<FeedPage | null> {
  if (!isUuid(conversationId) || !(before > 0)) return null;
  const supabase = await createClient();
  const head = await conversationHead(supabase, conversationId);
  if (!head || (head.userLo !== userId && head.userHi !== userId)) return null;
  const { items, more } = await readRange(supabase, conversationId, userId, {
    upTo: head.lastSeq,
    before: Math.min(before, head.lastSeq + 1),
    limit: MESSAGES_PAGE,
    ascending: false,
  });
  items.reverse();
  const ctx = await cardContext(cardsOf(items), userId);
  return { items, ...ctx, olderCursor: more && items.length > 0 ? seqOf(items[0]) : null };
}

/**
 * GET ?after=<seq> and every cardAction result: everything after `after` up to the newest seq, the
 * cards locked since, the open cards and their current loans and offers, and the send state.
 * { changed: false } when nothing has a seq above `after` (M8: states that change with time alone,
 * or a listing address edit, are not seen by this shortcut). null when it isn't the caller's chat.
 */
export async function getFeedDelta(conversationId: string, userId: string, after: number, force = false): Promise<FeedPoll | null> {
  if (!isUuid(conversationId) || !(after >= 0)) return null;
  const supabase = await createClient();
  const head = await conversationHead(supabase, conversationId);
  if (!head || (head.userLo !== userId && head.userHi !== userId)) return null;
  if (!force && head.lastSeq <= after) return { changed: false };
  const upTo = head.lastSeq;
  const [range, changed, open, state] = await Promise.all([
    readRange(supabase, conversationId, userId, { upTo, after, limit: DELTA_MAX, ascending: true }),
    changedCards(supabase, conversationId, after, upTo),
    openCards(supabase, conversationId, upTo),
    sendState(supabase, conversationId),
  ]);
  if (state === null) return null;
  let items = range.items;
  let reset: FeedDelta["reset"];
  if (range.more) {
    // Too much since `after`: send the newest page and let the store start its window again.
    const w = await newestWindow(supabase, conversationId, userId, upTo);
    items = w.items;
    reset = { olderCursor: w.olderCursor };
  }
  const ctx = await cardContext([...cardsOf(items), ...changed, ...open], userId);
  return {
    changed: true,
    items,
    changedCards: changed,
    openCards: open,
    ...ctx,
    state,
    newestSeq: upTo,
    renderedAt: Date.now(), // request time (session read first)
    ...(reset ? { reset } : {}),
  };
}

interface ListRow {
  conversation_id: string;
  other_id: string | null;
  other_name: string | null;
  last_activity_at: string;
  last_seq: number | string;
  last_type: string;
  last_sender_id: string | null;
  last_preview: string | null;
  last_card_kind: string | null;
  last_card_outcome: string | null;
  last_item_title: string | null;
  unread: number;
  needs_you: boolean;
  i_blocked: boolean;
}

const LIST_PAGE = 50;

/** "<lastActivityAt>,<id>" from ?before=, or null when malformed. */
export function parseListCursor(raw: string | null) {
  if (!raw) return null;
  const at = raw.lastIndexOf(",");
  const time = raw.slice(0, at);
  const id = raw.slice(at + 1);
  if (at <= 0 || !isUuid(id) || !Number.isFinite(Date.parse(time))) return null;
  return { at: time, id };
}

async function readList(userId: string, before: { at: string; id: string } | null): Promise<ConversationPage> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_conversations", {
    p_limit: LIST_PAGE,
    p_before_at: before?.at ?? null,
    p_before_id: before?.id ?? null,
  });
  if (error) throw error;
  const rows = (data ?? []) as ListRow[];
  const out = rows.map(
    (r): ConversationSummary => ({
      id: r.conversation_id,
      other: r.other_id && r.other_name !== null ? { id: r.other_id, display_name: r.other_name } : null,
      lastActivityAt: r.last_activity_at,
      lastSeq: num(r.last_seq),
      lastType: r.last_type === "text" ? "text" : "card",
      lastFromMe: r.last_sender_id !== null && r.last_sender_id === userId,
      // A removed text (its sender deleted the account) has no preview: the list shows "[message removed]".
      lastPreview: r.last_type === "text" && r.last_sender_id !== null ? r.last_preview : null,
      lastCardKind: (r.last_card_kind as CardKind | null) ?? null,
      lastCardOutcome: (r.last_card_outcome as CardOutcome | null) ?? null,
      lastItemTitle: r.last_item_title,
      unread: num(r.unread),
      needsYou: r.needs_you,
      iBlocked: r.i_blocked,
    }),
  );
  const last = rows[rows.length - 1];
  return { rows: out, next: rows.length === LIST_PAGE && last ? `${last.last_activity_at},${last.conversation_id}` : null };
}

/** The first page of the chat list, once per request (the layout's sidebar and the list page share it). */
const firstListPage = cache((userId: string) => readList(userId, null));

/** The chat list (my_conversations): the first page, or the page after `before`. */
export async function getConversationList(userId: string, before: { at: string; id: string } | null = null): Promise<ConversationPage> {
  return before ? readList(userId, before) : firstListPage(userId);
}

/** The badges and the /profile pointer (my_unread, S8). */
export async function getUnread(): Promise<UnreadSummary> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_unread");
  if (error) throw error;
  const conversations: UnreadSummary["conversations"] = {};
  let total = 0;
  let needsYou = 0;
  for (const r of (data ?? []) as { conversation_id: string; unread: number; needs_you: boolean }[]) {
    conversations[r.conversation_id] = { unread: num(r.unread), needsYou: r.needs_you };
    total += num(r.unread);
    if (r.needs_you) needsYou++;
  }
  return { total, needsYou, conversations };
}

/** conversation_with (D22): the pair's chat if there is one, and whether a new one could be started. */
export async function getConversationWith(otherId: string): Promise<{ conversationId: string | null; state: string } | null> {
  if (!isUuid(otherId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("conversation_with", { p_other: otherId });
  if (error) throw error;
  const row = (Array.isArray(data) ? data[0] : data) as { conversation_id: string | null; state: string } | null;
  return row ? { conversationId: row.conversation_id, state: row.state } : null;
}

/** Whether the caller has blocked `otherId` (blocks are visible to the blocker only). */
export async function iBlocked(userId: string, otherId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blocks")
    .select("blocked_id")
    .eq("blocker_id", userId)
    .eq("blocked_id", otherId)
    .maybeSingle();
  if (error) throw error;
  return data !== null;
}

/**
 * /messages/with/<id> (D22): the existing chat's id, or what the start page needs. null for an unknown
 * member or yourself (the proxy normally answered those already).
 */
export async function getStartTarget(otherId: string, me: Person): Promise<{ conversationId: string } | { other: Person; state: StartState } | null> {
  const found = await getConversationWith(otherId);
  if (!found || found.state === "self" || found.state === "not_found") return null;
  if (found.conversationId) return { conversationId: found.conversationId };
  const supabase = await createClient();
  const other = await person(supabase, otherId);
  if (!other) return null;
  let state: StartState;
  if (found.state === "unavailable") state = (await iBlocked(me.id, otherId)) ? "you_blocked" : "unavailable";
  else if (found.state === "cap_reached" || found.state === "adult_only") state = found.state;
  else state = "ok";
  return { other, state };
}

/** A loan's conversation (old /messages/<loanId> links). null when it isn't the caller's loan. */
export async function conversationForLoan(loanId: string): Promise<string | null> {
  if (!isUuid(loanId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("loans").select("conversation_id").eq("id", loanId).maybeSingle();
  if (error) throw error;
  return (data as { conversation_id: string | null } | null)?.conversation_id ?? null;
}

/** Settings, "Blocked members" (S12 d). */
export async function getMyBlocks(userId: string): Promise<BlockedMember[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blocks")
    .select("blocked_id, created_at, profile:profiles!blocks_blocked_id_fkey(display_name)")
    .eq("blocker_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as { blocked_id: string; created_at: string; profile: { display_name: string } | null }[]).map((b) => ({
    id: b.blocked_id,
    display_name: b.profile?.display_name ?? null,
    blocked_at: b.created_at,
  }));
}

/**
 * For a block confirm outside a chat (/profile/<id>): whether you already blocked them, and the loans
 * a block by you could end (F2(2) refinement). Request time.
 */
export async function getBlockContext(userId: string, otherId: string): Promise<{ blocked: boolean; risks: BlockRisk[] }> {
  if (!isUuid(otherId) || otherId === userId) return { blocked: false, risks: [] };
  const supabase = await createClient();
  const [blocked, lent] = await Promise.all([
    iBlocked(userId, otherId),
    supabase.from("loans").select("id").eq("lender_id", userId).eq("borrower_id", otherId).eq("status", "handed_off"),
  ]);
  if (lent.error) throw lent.error;
  const ids = (lent.data as { id: string }[]).map((l) => l.id);
  const loans = await getCardLoans(ids);
  return { blocked, risks: blockRisks(Object.values(loans), userId, Date.now()) };
}

/**
 * The /messages/with/<id> page: the start view, or (when the proxy's lookup failed and a chat exists
 * after all) that chat, rendered in place rather than redirected. null for an unknown member or yourself.
 */
export async function getNewConversation(
  otherId: string,
  me: Person,
): Promise<{ start: NewConversationView } | { conversation: ConversationView } | null> {
  const target = await getStartTarget(otherId, me);
  if (!target) return null;
  if ("conversationId" in target) {
    const conversation = await getConversationView(target.conversationId, me);
    return conversation ? { conversation } : null;
  }
  return { start: { me, other: target.other, state: target.state, renderedAt: Date.now() } }; // request time (session read first)
}

/**
 * The phone bar of a chat page: the other person and whether you blocked them (the person menu).
 * Once per request (the title and the menu share it). null when it isn't the caller's chat.
 */
export const getChatBar = cache(async (conversationId: string, userId: string): Promise<{ other: Person | null; iBlocked: boolean } | null> => {
  if (!isUuid(conversationId)) return null;
  const supabase = await createClient();
  const head = await conversationHead(supabase, conversationId);
  if (!head || (head.userLo !== userId && head.userHi !== userId)) return null;
  const otherId = head.userLo === userId ? head.userHi : head.userLo;
  const [other, blocked] = await Promise.all([person(supabase, otherId), otherId ? iBlocked(userId, otherId) : Promise.resolve(false)]);
  return { other, iBlocked: blocked };
});
