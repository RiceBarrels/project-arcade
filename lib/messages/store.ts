"use client";

import { useCallback, useLayoutEffect, useSyncExternalStore } from "react";
import type {
  CardButtonName,
  CardLoan,
  CardOffer,
  CardToolName,
  ConversationView,
  FeedDelta,
  FeedPage,
  LoanCard,
  MeetingInfo,
  Person,
  TextMessage,
  TimelineItem,
} from "@/components/messages/types";
import { isUuid, READ_MARK_MIN_MS, WRITES_ENABLED } from "@/lib/domain";
import { createClient } from "@/lib/supabase/client";

// One store per chat, kept at module level and keyed by conversation id (D24,
// S6), so a remount (the template after D23's replaceState, a sidebar switch)
// finds everything again. Every input merges into it: the server props on each
// render, older pages, polls, optimistic rows and each action's result.
// - A newer copy of a card (higher changed_seq) always wins; an older copy never does.
// - A text is never replaced, except an optimistic row by its real row (same
//   client_id) and a row whose sender has since deleted their account.
// - The timeline is a window that always reaches the newest item: from
//   olderCursor up. Open cards outside the window live only in openCards (the
//   open-loans strip), never in the log.
// Browser only: on the server the hooks return the props unchanged, so nothing
// is shared between requests. Sign-out reloads the page (D27), which empties it.

interface Entry {
  id: string;
  me: Person;
  other: Person | null;
  state: ConversationView["state"];
  texts: Map<string, TextMessage>;
  /** Every card the entry knows, in its newest version. */
  cards: Map<string, LoanCard>;
  /** Cards that are part of the timeline window. */
  windowCards: Set<string>;
  /** Open cards for the strip (filtered on outcome when the snapshot is built). */
  openIds: Set<string>;
  /** Optimistic rows by client_id, in the order they were written. */
  local: Map<string, TextMessage>;
  loans: Record<string, CardLoan>;
  offers: Record<string, CardOffer>;
  meeting: Record<string, MeetingInfo>;
  olderCursor: number | null;
  newestSeq: number;
  lastReadSeq: number;
  focusLoanId: string | null;
  renderedAt: number;
  snapshot: ConversationView;
}

const entries = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();

function subscribeKey(key: string, listener: () => void) {
  let set = listeners.get(key);
  if (!set) listeners.set(key, (set = new Set()));
  set.add(listener);
  return () => {
    set.delete(listener);
    if (set.size === 0) listeners.delete(key);
  };
}
function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

/**
 * A React key for a timeline row. Your own texts use their client_id, so the optimistic row and the
 * real one that replaces it are the same element (no remount, no second entrance animation).
 */
export const itemKey = (item: TimelineItem) =>
  item.type === "card" ? `card:${item.card.id}` : item.message.client_id ? `own:${item.message.client_id}` : `text:${item.message.id}`;

const seqOf = (item: TimelineItem) => (item.type === "text" ? item.message.seq : item.card.seq);

function buildSnapshot(e: Entry): ConversationView {
  const items: TimelineItem[] = [];
  for (const message of e.texts.values()) items.push({ type: "text", message });
  for (const id of e.windowCards) {
    const card = e.cards.get(id);
    if (card) items.push({ type: "card", card });
  }
  items.sort((a, b) => seqOf(a) - seqOf(b));
  for (const message of e.local.values()) items.push({ type: "text", message });
  const openCards: LoanCard[] = [];
  for (const id of e.openIds) {
    const card = e.cards.get(id);
    if (card && card.outcome === null) openCards.push(card);
  }
  openCards.sort((a, b) => a.seq - b.seq);
  return {
    id: e.id,
    me: e.me,
    other: e.other,
    state: e.state,
    items,
    openCards,
    olderCursor: e.olderCursor,
    newestSeq: e.newestSeq,
    lastReadSeq: e.lastReadSeq,
    loans: e.loans,
    offers: e.offers,
    meeting: e.meeting,
    focusLoanId: e.focusLoanId,
    renderedAt: e.renderedAt,
  };
}

function rebuild(e: Entry) {
  e.snapshot = buildSnapshot(e);
  emit(`conv:${e.id}`);
}

/** Store one card version; true when it changed anything. */
function putCard(e: Entry, card: LoanCard) {
  const had = e.cards.get(card.id);
  if (had && (card.changed_seq ?? 0) <= (had.changed_seq ?? 0)) return false;
  e.cards.set(card.id, card);
  return true;
}

/** Store one text; true when it changed anything. */
function putText(e: Entry, message: TextMessage) {
  if (message.local) return false;
  let changed = false;
  if (message.client_id && e.local.delete(message.client_id)) changed = true;
  const had = e.texts.get(message.id);
  if (had && !(message.removed && !had.removed)) return changed;
  e.texts.set(message.id, message);
  return true;
}

/** Store timeline items (they join the window); true when anything changed. */
function putItems(e: Entry, items: TimelineItem[]) {
  let changed = false;
  for (const item of items) {
    if (item.type === "text") {
      if (putText(e, item.message)) changed = true;
      continue;
    }
    if (putCard(e, item.card)) changed = true;
    if (!e.windowCards.has(item.card.id)) {
      e.windowCards.add(item.card.id);
      changed = true;
    }
    // A card posted since the last render is open: it belongs in the strip as well.
    if (item.card.outcome === null && !e.openIds.has(item.card.id)) {
      e.openIds.add(item.card.id);
      changed = true;
    }
  }
  return changed;
}

/** Merge maps keyed by id: a fresher source replaces entries, an older one only fills gaps. */
function mergeMap<T>(into: Record<string, T>, from: Record<string, T>, fresher: boolean) {
  let next = into;
  for (const [k, v] of Object.entries(from)) {
    if (into[k] === v || (!fresher && k in into)) continue;
    if (next === into) next = { ...into };
    next[k] = v;
  }
  return next;
}

/** Forget the window (a jump the entry can't join up with), keeping open cards and optimistic rows. */
function resetWindow(e: Entry, olderCursor: number | null) {
  e.texts.clear();
  e.windowCards.clear();
  e.olderCursor = olderCursor;
}

interface Source {
  items: TimelineItem[];
  changedCards?: LoanCard[];
  openCards?: LoanCard[];
  loans: Record<string, CardLoan>;
  offers: Record<string, CardOffer>;
  meeting: Record<string, MeetingInfo>;
  state?: ConversationView["state"];
  /** Undefined for an older page (it says nothing about the present). */
  newestSeq?: number;
  renderedAt?: number;
  /** A window start (a view or a page); for a delta only with reset. */
  olderCursor?: number | null;
  /** The source is a newest window that may not join up with what the entry holds. */
  window?: boolean;
}

/** Merge one source into an entry. Returns true when it changed anything (the caller rebuilds). */
function apply(e: Entry, src: Source) {
  let changed = false;
  const fresher = src.newestSeq !== undefined && src.newestSeq >= e.newestSeq;
  // A newest window whose oldest item is past everything the entry holds can't be joined up (seqs
  // also advance on card locks, so this is conservative: it may drop pages that did join up).
  if (src.window && src.olderCursor !== undefined && src.olderCursor !== null && src.olderCursor > e.newestSeq) {
    resetWindow(e, src.olderCursor);
    changed = true;
  } else if (src.olderCursor !== undefined && e.olderCursor !== null && (src.olderCursor === null || src.olderCursor < e.olderCursor)) {
    e.olderCursor = src.olderCursor;
    changed = true;
  }
  if (putItems(e, src.items)) changed = true;
  for (const card of src.changedCards ?? []) if (putCard(e, card)) changed = true;
  if (src.openCards) {
    for (const card of src.openCards) if (putCard(e, card)) changed = true;
    if (fresher) {
      // The source's list is complete for its moment; keep only cards posted after it.
      const ids = new Set(src.openCards.map((c) => c.id));
      for (const id of e.openIds) if ((e.cards.get(id)?.seq ?? 0) > src.newestSeq!) ids.add(id);
      if (ids.size !== e.openIds.size || [...ids].some((id) => !e.openIds.has(id))) {
        e.openIds = ids;
        changed = true;
      }
    } else {
      for (const card of src.openCards) {
        if (e.openIds.has(card.id)) continue;
        e.openIds.add(card.id);
        changed = true;
      }
    }
  }
  const loans = mergeMap(e.loans, src.loans, fresher);
  const offers = mergeMap(e.offers, src.offers, fresher);
  const meeting = mergeMap(e.meeting, src.meeting, fresher);
  if (loans !== e.loans || offers !== e.offers || meeting !== e.meeting) {
    e.loans = loans;
    e.offers = offers;
    e.meeting = meeting;
    changed = true;
  }
  if (fresher && src.state !== undefined && src.state !== e.state) {
    e.state = src.state;
    changed = true;
  }
  if (src.newestSeq !== undefined && src.newestSeq > e.newestSeq) {
    e.newestSeq = src.newestSeq;
    changed = true;
  }
  if (fresher && src.renderedAt !== undefined && src.renderedAt > e.renderedAt) {
    e.renderedAt = src.renderedAt;
    changed = true;
  }
  return changed;
}

function create(view: ConversationView): Entry {
  const e: Entry = {
    id: view.id,
    me: view.me,
    other: view.other,
    state: view.state,
    texts: new Map(),
    cards: new Map(),
    windowCards: new Set(),
    openIds: new Set(view.openCards.map((c) => c.id)),
    local: new Map(),
    loans: view.loans,
    offers: view.offers,
    meeting: view.meeting,
    olderCursor: view.olderCursor,
    newestSeq: view.newestSeq,
    lastReadSeq: view.lastReadSeq,
    focusLoanId: view.focusLoanId,
    renderedAt: view.renderedAt,
    // The props themselves, so hydration and the first client read agree (no extra render).
    snapshot: view,
  };
  for (const item of view.items) {
    if (item.type === "text") e.texts.set(item.message.id, item.message);
    else {
      e.cards.set(item.card.id, item.card);
      e.windowCards.add(item.card.id);
    }
  }
  for (const card of view.openCards) if (!e.cards.has(card.id)) e.cards.set(card.id, card);
  return e;
}

function entryFor(view: ConversationView) {
  let e = entries.get(view.id);
  if (!e) entries.set(view.id, (e = create(view)));
  return e;
}

const samePerson = (a: Person | null, b: Person | null) => a === b || (a !== null && b !== null && a.id === b.id && a.display_name === b.display_name);

/**
 * Merge server props into the store. useConversation does this after every render with new props;
 * call it yourself with startConversation's view before showing that chat (D23).
 */
export function seedConversation(view: ConversationView) {
  const e = entries.get(view.id);
  if (!e) {
    entries.set(view.id, create(view));
    emit(`conv:${view.id}`);
    return;
  }
  let changed = apply(e, { ...view, window: true });
  if (view.focusLoanId !== e.focusLoanId) {
    e.focusLoanId = view.focusLoanId;
    changed = true;
  }
  if (view.newestSeq >= e.newestSeq) {
    if (!samePerson(view.other, e.other)) {
      e.other = view.other;
      changed = true;
    }
    if (view.lastReadSeq > e.lastReadSeq) {
      e.lastReadSeq = view.lastReadSeq;
      changed = true;
    }
  }
  if (changed) rebuild(e);
}

/**
 * A poll answer or a cardAction result. A delta with `reset` (too much happened since ?after=) is a
 * fresh newest window and replaces the entry's window.
 */
export function applyDelta(conversationId: string, delta: FeedDelta) {
  const e = entries.get(conversationId);
  if (!e) return;
  const src: Source = delta.reset ? { ...delta, olderCursor: delta.reset.olderCursor, window: true } : delta;
  if (delta.reset) resetWindow(e, delta.reset.olderCursor);
  if (apply(e, src) || delta.reset) rebuild(e);
}

/** An older page ("Show earlier messages"). */
export function applyPage(conversationId: string, page: FeedPage) {
  const e = entries.get(conversationId);
  if (e && apply(e, { ...page, newestSeq: undefined })) rebuild(e);
}

/** Your new message, shown at once as "Sending..." (D24). */
export function addLocalMessage(conversationId: string, body: string, clientId: string) {
  const e = entries.get(conversationId);
  if (!e) return;
  e.local.set(clientId, {
    id: `local:${clientId}`,
    conversation_id: conversationId,
    seq: 0,
    sender_id: e.me.id,
    body,
    loan_id: null,
    client_id: clientId,
    created_at: new Date().toISOString(),
    removed: false,
    local: "sending",
  });
  rebuild(e);
}

/** The send went through: the real row replaces the optimistic one. */
export function resolveLocalMessage(conversationId: string, message: TextMessage) {
  const e = entries.get(conversationId);
  if (!e || !putText(e, message)) return;
  if (message.seq > e.newestSeq) e.newestSeq = message.seq;
  rebuild(e);
}

/** "Not sent." (failed, with Try again), or back to "Sending..." on a retry. */
export function markLocalMessage(conversationId: string, clientId: string, local: "sending" | "failed") {
  const e = entries.get(conversationId);
  const m = e?.local.get(clientId);
  if (!e || !m || m.local === local) return;
  e.local.set(clientId, { ...m, local });
  rebuild(e);
}

/** Drop an optimistic row (the chat's state changed and a notice replaces the composer). */
export function dropLocalMessage(conversationId: string, clientId: string) {
  const e = entries.get(conversationId);
  if (e?.local.delete(clientId)) rebuild(e);
}

/**
 * Set the chat's send state at once (after a block or unblock, a send refused with a state, or
 * confirmAdult), so the composer and the person menu flip before the next poll. The next fresher
 * server read replaces it as usual.
 */
export function setConversationState(conversationId: string, state: ConversationView["state"]) {
  const e = entries.get(conversationId);
  if (!e || e.state === state) return;
  e.state = state;
  rebuild(e);
}

/**
 * An already-seeded chat's live view, for UI outside the chat component (the phone bar's person
 * menu). null until that chat is in the store, and always null on the server and during hydration.
 */
export function useConversationById(conversationId: string): ConversationView | null {
  const subscribe = useCallback((l: () => void) => subscribeKey(`conv:${conversationId}`, l), [conversationId]);
  const get = useCallback(() => entries.get(conversationId)?.snapshot ?? null, [conversationId]);
  return useSyncExternalStore(subscribe, get, () => null);
}

/** The store's newestSeq: cardAction's afterSeq and the poll's ?after=. */
export function newestSeqOf(conversationId: string) {
  return entries.get(conversationId)?.newestSeq ?? 0;
}

/**
 * The chat as the store has it, starting from the server props; re-renders on every change.
 * lastReadSeq moves forward as read marks are sent: to keep the "New" divider where it was when the
 * chat opened, read it once per mount.
 */
export function useConversation(view: ConversationView): ConversationView {
  const id = view.id;
  const subscribe = useCallback((l: () => void) => subscribeKey(`conv:${id}`, l), [id]);
  const getSnapshot = useCallback(() => entryFor(view).snapshot, [view]);
  const getServerSnapshot = useCallback(() => view, [view]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // New props (a refresh, a ?loan= change, a remount with fresher data) merge before paint.
  useLayoutEffect(() => seedConversation(view), [view]);
  return snapshot;
}

// ---- Card UI state: pending and error per card, shared by every copy of it (D24) ------------------

export interface CardUi {
  /** The button or tool whose action is running; null when idle. */
  pending: CardButtonName | CardToolName | null;
  /** An English source string (msg) from the last failed action; null when none. */
  error: string | null;
}
const IDLE: CardUi = { pending: null, error: null };
const cardUi = new Map<string, CardUi>();

export function setCardUi(cardId: string, ui: Partial<CardUi>) {
  const next = { ...(cardUi.get(cardId) ?? IDLE), ...ui };
  if (next.pending === null && next.error === null) cardUi.delete(cardId);
  else cardUi.set(cardId, next);
  emit(`card:${cardId}`);
}

export function useCardUi(cardId: string): CardUi {
  const subscribe = useCallback((l: () => void) => subscribeKey(`card:${cardId}`, l), [cardId]);
  const get = useCallback(() => cardUi.get(cardId) ?? IDLE, [cardId]);
  return useSyncExternalStore(subscribe, get, () => IDLE);
}

// ---- Read marks (D25): the browser client, not a Server Action ----------------------------------

const readSent = new Map<string, number>();
const readWanted = new Map<string, number>();
const readSentAt = new Map<string, number>();
const readTimers = new Map<string, ReturnType<typeof setTimeout>>();
const readListeners = new Set<(conversationId: string, seq: number) => void>();

function sendRead(conversationId: string) {
  readTimers.delete(conversationId);
  const seq = readWanted.get(conversationId) ?? 0;
  if (seq <= (readSent.get(conversationId) ?? 0)) return;
  readSent.set(conversationId, seq);
  readSentAt.set(conversationId, Date.now());
  const e = entries.get(conversationId);
  if (e && seq > e.lastReadSeq) {
    e.lastReadSeq = seq;
    rebuild(e);
  }
  readListeners.forEach((l) => l(conversationId, seq));
  createClient()
    .rpc("mark_conversation_read", { p_conversation: conversationId, p_up_to_seq: seq })
    .then(
      () => undefined,
      () => undefined,
    );
}

/**
 * Mark a chat read up to `seq` (the newest seq on screen). At most once per READ_MARK_MIN_MS per chat,
 * always ending with the highest seq asked for. Silent on failure; does nothing in preview or while
 * writes are off. Call it only while the chat is the visible route and the log is near the bottom.
 */
export function markRead(conversationId: string, seq: number) {
  if (!WRITES_ENABLED || !isUuid(conversationId) || !(seq > 0)) return;
  if (seq <= Math.max(readSent.get(conversationId) ?? 0, readWanted.get(conversationId) ?? 0)) return;
  readWanted.set(conversationId, seq);
  if (readTimers.has(conversationId)) return;
  const wait = Math.max(0, (readSentAt.get(conversationId) ?? 0) + READ_MARK_MIN_MS - Date.now());
  readTimers.set(
    conversationId,
    setTimeout(() => sendRead(conversationId), wait),
  );
}

/** Called with each read mark sent (the list clears that row's unread when seq >= its lastSeq). */
export function onReadMark(listener: (conversationId: string, seq: number) => void) {
  readListeners.add(listener);
  return () => {
    readListeners.delete(listener);
  };
}

// ---- Time for the cards ------------------------------------------------------------------------

let nowMs = 0;
let nowTimer: ReturnType<typeof setInterval> | undefined;
const nowListeners = new Set<() => void>();
function subscribeNow(listener: () => void) {
  nowListeners.add(listener);
  nowTimer ??= setInterval(() => {
    nowMs = Date.now();
    nowListeners.forEach((l) => l());
  }, 30_000);
  return () => {
    nowListeners.delete(listener);
    if (nowListeners.size === 0) {
      clearInterval(nowTimer);
      nowTimer = undefined;
    }
  };
}
function nowSnapshot() {
  if (!nowMs || Date.now() - nowMs > 30_000) nowMs = Date.now();
  return nowMs;
}

/**
 * "now" for lib/cards.ts: the server's render time during SSR and hydration (so both render the same
 * buttons), then the browser clock, updated every 30 seconds.
 */
export function useCardNow(renderedAt: number) {
  return useSyncExternalStore(subscribeNow, nowSnapshot, () => renderedAt);
}
