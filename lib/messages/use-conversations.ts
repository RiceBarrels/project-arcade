"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import type { ConversationPage, ConversationSummary } from "@/components/messages/types";
import { POLL_LIST_MS } from "@/lib/domain";
import { onReadMark } from "@/lib/messages/store";
import type { PreviewRole } from "@/lib/mock-messages";
import { sessionUserId } from "@/lib/session-cookie";

// The chat list (3.11), one store for the desktop sidebar and the phone list:
// seeded from the server's first page, then a GET of /api/messages every
// POLL_LIST_MS, on focus and when the route shows; "Show more" adds the next
// page. A row's unread clears locally once a read mark at or past its lastSeq
// was sent (D25). Paused while the tab is hidden, stopped by a 401 (M3).
// Module level, so the sidebar (layout) and the list page share it; sign-out
// reloads the page and empties it (D27). The sample list of /messages/preview
// is kept apart (read once per role, never polled), so its rows never mix with
// yours when you go between the sample chat and a real one.
// Warmed in the background ("use more prefetch" 3A, owner 2026-12-21): once a
// member's unread counts come back (use-unread.ts), the first page is read
// while the browser is idle and kept current when the counts change, so the
// Messages page shows the list at once while its own first page loads
// (WarmChatList, conversation-list.tsx). Read-only: it marks nothing as read.
// The store remembers whose list it holds (the session cookie's member id,
// lib/session-cookie.ts): the warm list shows only to that member, and a
// first page for someone else (another member signed in, in another tab)
// replaces the list instead of merging into it.

interface ListState {
  rows: ConversationSummary[];
  next: string | null;
  /** The first page has been read (from the server or a poll). */
  loaded: boolean;
}

const EMPTY: ListState = { rows: [], next: null, loaded: false };
let state: ListState = EMPTY;
/** Whose list `state` holds: the session cookie's member id when it was read (not verified; null when unreadable). */
let owner: string | null = null;
const listeners = new Set<() => void>();
/** The sample list and the role it was read for; `wanted`: the role last asked for (a late answer for another role is dropped). */
let sample: { role: PreviewRole; list: ListState } | null = null;
let wanted: PreviewRole | null = null;

const notify = () => listeners.forEach((l) => l());

function set(next: ListState) {
  state = next;
  notify();
}

const order = (a: ConversationSummary, b: ConversationSummary) =>
  a.lastActivityAt === b.lastActivityAt ? (a.id < b.id ? 1 : -1) : a.lastActivityAt < b.lastActivityAt ? 1 : -1;

/** Merge a page: its rows replace the same chats; `first` also takes its `next` when nothing more was loaded. */
function mergePage(page: ConversationPage, first: boolean) {
  const byId = new Map(state.rows.map((r) => [r.id, r]));
  for (const r of page.rows) byId.set(r.id, r);
  const rows = [...byId.values()].sort(order);
  const next = first ? (state.loaded && state.rows.length > page.rows.length ? state.next : page.next) : page.next;
  set({ rows, next, loaded: true });
}

/** Seed from the server's first page (the layout or the list page). Never replaces newer rows of the same member. */
export function seedConversations(page: ConversationPage) {
  const who = sessionUserId();
  if (state.loaded && owner === who) {
    // Fresher rows only: a row with a later lastActivityAt or a newer lastSeq wins.
    const byId = new Map(state.rows.map((r) => [r.id, r]));
    let changed = false;
    for (const r of page.rows) {
      const had = byId.get(r.id);
      if (!had || r.lastSeq > had.lastSeq || r.unread !== had.unread || r.needsYou !== had.needsYou || r.iBlocked !== had.iBlocked) {
        byId.set(r.id, r);
        changed = true;
      }
    }
    if (changed) set({ ...state, rows: [...byId.values()].sort(order) });
    return;
  }
  owner = who;
  set({ rows: [...page.rows].sort(order), next: page.next, loaded: true });
}

/** Read the first page now: "ok", "signed_out" (401), or "failed" (offline, a 5xx, the session changed meanwhile). */
async function readFirstPage(): Promise<"ok" | "signed_out" | "failed"> {
  const who = sessionUserId();
  try {
    const res = await fetch("/api/messages", { cache: "no-store" });
    if (res.status === 401) return "signed_out";
    if (!res.ok) return "failed";
    const page = (await res.json()) as ConversationPage;
    // The session changed while it was asked (signed out, or someone else in another tab): not theirs.
    if (sessionUserId() !== who) return "failed";
    if (state.loaded && owner !== who) {
      owner = who;
      set({ rows: [...page.rows].sort(order), next: page.next, loaded: true });
    } else {
      owner = who;
      mergePage(page, true);
    }
    return "ok";
  } catch {
    return "failed";
  }
}

/** Read the first page again now. false when signed out. */
export async function refreshConversations(): Promise<boolean> {
  return (await readFirstPage()) !== "signed_out";
}

/** The counts the list was last warmed for (use-unread.ts's summary, as a string); null before the first. */
let warmedFor: string | null = null;

/** No background reads on a connection that asks to save data, or a slow one. */
function saveData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return c?.saveData === true || /(^|-)2g$/.test(c?.effectiveType ?? "");
}

/** Once the browser is idle (Safari has no requestIdleCallback: a short timeout instead). */
function whenIdle(run: () => void) {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(run, { timeout: 4000 });
  else setTimeout(run, 1500);
}

/**
 * Called with the member's unread counts each time they are read (use-unread.ts): the first time,
 * read the first page in the background unless the list is already here; afterwards, when the counts
 * changed, read it again if it is held, so it stays current. Nothing on Save-Data or 2g.
 */
export function warmConversations(counts: string) {
  if (counts === warmedFor) return;
  const before = warmedFor;
  const first = before === null;
  warmedFor = counts;
  if (first ? state.loaded && owner !== null && owner === sessionUserId() : !state.loaded) return;
  if (saveData()) return;
  whenIdle(() => {
    void readFirstPage().then((result) => {
      // Not read (offline, an outage): the next counts try again, as if this one never came.
      if (result === "failed" && warmedFor === counts) warmedFor = before;
      else if (result === "signed_out") resetConversations();
    });
  });
}

/** Signed out (the counts answered 401, or the session cookie is gone): forget the list. */
export function resetConversations() {
  warmedFor = null;
  owner = null;
  if (state.loaded) set(EMPTY);
}

/** "Show more": the next page. false when there is none or it failed. */
export async function loadMoreConversations(): Promise<boolean> {
  if (!state.next) return false;
  try {
    const res = await fetch(`/api/messages?before=${encodeURIComponent(state.next)}`, { cache: "no-store" });
    if (!res.ok) return false;
    mergePage((await res.json()) as ConversationPage, false);
    return true;
  } catch {
    return false;
  }
}

/** The sample list for `role` (fixtures, one page). A failed read shows an empty list rather than loading forever. */
async function loadSample(role: PreviewRole) {
  wanted = role;
  if (sample?.role === role) return;
  let rows: ConversationSummary[] = [];
  try {
    const res = await fetch(`/api/messages?preview=${role}`, { cache: "no-store" });
    if (res.ok) rows = [...((await res.json()) as ConversationPage).rows].sort(order);
  } catch {
    // keep the empty list
  }
  if (wanted !== role) return;
  sample = { role, list: { rows, next: null, loaded: true } };
  notify();
}

/** Clear a row's unread when a read mark covers its newest seq. */
onReadMark((conversationId, seq) => {
  const row = state.rows.find((r) => r.id === conversationId);
  if (!row || row.unread === 0 || seq < row.lastSeq) return;
  set({ ...state, rows: state.rows.map((r) => (r.id === conversationId ? { ...r, unread: 0 } : r)) });
});

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/**
 * The list this device already holds, for the Messages page while its own first page loads
 * (WarmChatList): only when it is the signed-in member's own, else null. null on the server and
 * during hydration, as the fallback it stands in for renders there.
 */
export function useWarmConversations(): ListState | null {
  const snapshot = useSyncExternalStore(subscribe, () => state, () => EMPTY);
  return snapshot.loaded && owner !== null && owner === sessionUserId() ? snapshot : null;
}

/**
 * The chat list. `initial`: the server's first page (seeds the store; also what the server and
 * hydration render). `preview`: the fixture list of /messages/preview instead of yours. `warm`: shown
 * from the store while the server's page loads (WarmChatList): no read of its own on mount (the
 * store was just read), polling as usual.
 */
export function useConversations(initial: ConversationPage | null = null, preview: PreviewRole | null = null, warm = false): ListState {
  const mine = preview ? null : initial;
  const serverState = useMemo((): ListState => (mine ? { rows: mine.rows, next: mine.next, loaded: true } : EMPTY), [mine]);
  // The first client read takes the server's page without notifying anyone (nobody else can hold older data yet).
  const getSnapshot = useCallback(() => {
    if (preview) return sample?.role === preview ? sample.list : EMPTY;
    // Someone else's list (another member signed in on this device, in another tab) is never shown:
    // the server's page stands in until it is seeded below, else nothing.
    if (state.loaded && owner !== sessionUserId()) return mine ? serverState : EMPTY;
    if (!state.loaded && mine) {
      state = { rows: [...mine.rows].sort(order), next: mine.next, loaded: true };
      owner = sessionUserId();
    }
    return state;
  }, [mine, preview, serverState]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => serverState);
  // A later server render (a refresh) merges its fresher rows.
  useLayoutEffect(() => {
    if (mine) seedConversations(mine);
  }, [mine]);
  useEffect(() => {
    if (preview) {
      void loadSample(preview);
      return;
    }
    wanted = null;
    let stopped = false;
    const tick = () => {
      if (stopped || document.visibilityState !== "visible") return;
      void refreshConversations().then((signedIn) => {
        if (!signedIn) stop();
      });
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    const timer = setInterval(tick, POLL_LIST_MS);
    window.addEventListener("focus", tick);
    document.addEventListener("visibilitychange", onVisible);
    function stop() {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener("focus", tick);
      document.removeEventListener("visibilitychange", onVisible);
    }
    if (!mine && !warm) tick();
    return stop;
  }, [mine, preview, warm]);
  return snapshot;
}
