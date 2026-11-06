"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import type { ConversationPage, ConversationSummary } from "@/components/messages/types";
import { POLL_LIST_MS } from "@/lib/domain";
import { onReadMark } from "@/lib/messages/store";
import type { PreviewRole } from "@/lib/mock-messages";

// The chat list (3.11), one store for the desktop sidebar and the phone list:
// seeded from the server's first page, then a GET of /api/messages every
// POLL_LIST_MS, on focus and when the route shows; "Show more" adds the next
// page. A row's unread clears locally once a read mark at or past its lastSeq
// was sent (D25). Paused while the tab is hidden, stopped by a 401 (M3).
// Module level, so the sidebar (layout) and the list page share it; sign-out
// reloads the page and empties it (D27). The sample list of /messages/preview
// is kept apart (read once per role, never polled), so its rows never mix with
// yours when you go between the sample chat and a real one.

interface ListState {
  rows: ConversationSummary[];
  next: string | null;
  /** The first page has been read (from the server or a poll). */
  loaded: boolean;
}

const EMPTY: ListState = { rows: [], next: null, loaded: false };
let state: ListState = EMPTY;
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

/** Seed from the server's first page (the layout or the list page). Never replaces newer rows. */
export function seedConversations(page: ConversationPage) {
  if (state.loaded) {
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
  set({ rows: [...page.rows].sort(order), next: page.next, loaded: true });
}

/** Read the first page again now. false when signed out. */
export async function refreshConversations(): Promise<boolean> {
  try {
    const res = await fetch("/api/messages", { cache: "no-store" });
    if (res.status === 401) return false;
    if (res.ok) mergePage((await res.json()) as ConversationPage, true);
    return true;
  } catch {
    return true;
  }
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
 * The chat list. `initial`: the server's first page (seeds the store; also what the server and
 * hydration render). `preview`: the fixture list of /messages/preview instead of yours.
 */
export function useConversations(initial: ConversationPage | null = null, preview: PreviewRole | null = null): ListState {
  const mine = preview ? null : initial;
  const serverState = useMemo((): ListState => (mine ? { rows: mine.rows, next: mine.next, loaded: true } : EMPTY), [mine]);
  // The first client read takes the server's page without notifying anyone (nobody else can hold older data yet).
  const getSnapshot = useCallback(() => {
    if (preview) return sample?.role === preview ? sample.list : EMPTY;
    if (!state.loaded && mine) state = { rows: [...mine.rows].sort(order), next: mine.next, loaded: true };
    return state;
  }, [mine, preview]);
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
    if (!mine) tick();
    return stop;
  }, [mine, preview]);
  return snapshot;
}
