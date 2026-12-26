"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { UnreadSummary } from "@/components/messages/types";
import { POLL_UNREAD_MS } from "@/lib/domain";
import { onReadMark } from "@/lib/messages/store";
import { resetConversations, warmConversations } from "@/lib/messages/use-conversations";
// The session cookies (lib/session-cookie.ts): only to avoid asking when signed out; the API decides.
import { sessionCookies } from "@/lib/session-cookie";

// The Messages tab badge and the header link count (3.11, 4.9): a GET of
// /api/messages/unread every POLL_UNREAD_MS and on focus. Client-only (null on
// the server and during hydration), so the root layout's static shell gets no
// new dynamic hole. A read mark you send clears that chat's count at once.
// Paused while the tab is hidden. Nothing is asked without a session cookie,
// and nothing more after a 401 until the session changes (signed out, M3).
// Each set of counts read for a member also warms the chat list in the
// background (use-conversations.ts, warmConversations); signed out, it is
// forgotten. Not for the sample numbers of /messages/preview.

let summary: UnreadSummary | null = null;
const listeners = new Set<() => void>();
let users = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let inflight: Promise<void> | null = null;
/** The session cookies a 401 answered; no new request until they change (a sign-in reloads the page anyway). */
let refusedFor: string | null = null;
let previewRole: "lender" | "borrower" | null = null;

function set(next: UnreadSummary | null) {
  summary = next;
  listeners.forEach((l) => l());
}

/** Read the counts now. Signed-out visitors (public pages) send nothing, so their console stays clean. */
export function refreshUnread(): Promise<void> {
  const cookies = sessionCookies();
  if (!cookies || cookies === refusedFor) {
    if (summary) set(null);
    resetConversations();
    return Promise.resolve();
  }
  inflight ??= (async () => {
    try {
      const res = await fetch(`/api/messages/unread${previewRole ? `?preview=${previewRole}` : ""}`, { cache: "no-store" });
      if (res.status === 401) {
        refusedFor = cookies;
        set(null);
        resetConversations();
        return;
      }
      if (res.ok) {
        const next = (await res.json()) as UnreadSummary;
        set(next);
        if (!previewRole) warmConversations(JSON.stringify([next.total, next.needsYou, Object.entries(next.conversations).sort()]));
      }
    } catch {
      // Keep the last numbers.
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

onReadMark((conversationId) => {
  const row = summary?.conversations[conversationId];
  if (!summary || !row || row.unread === 0) return;
  set({
    ...summary,
    total: Math.max(0, summary.total - row.unread),
    conversations: { ...summary.conversations, [conversationId]: { ...row, unread: 0 } },
  });
});

const tick = () => {
  if (document.visibilityState === "visible") void refreshUnread();
};
const onVisible = () => {
  if (document.visibilityState === "visible") void refreshUnread();
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The unread summary, or null (server, hydration, signed out, not read yet). `preview`: the fixture numbers. */
export function useUnread(preview: "lender" | "borrower" | null = null): UnreadSummary | null {
  const snapshot = useSyncExternalStore(subscribe, () => summary, () => null);
  useEffect(() => {
    previewRole = preview;
    users += 1;
    if (users === 1) {
      timer = setInterval(tick, POLL_UNREAD_MS);
      window.addEventListener("focus", tick);
      document.addEventListener("visibilitychange", onVisible);
    }
    void refreshUnread();
    return () => {
      users -= 1;
      if (users === 0) {
        clearInterval(timer);
        window.removeEventListener("focus", tick);
        document.removeEventListener("visibilitychange", onVisible);
      }
    };
  }, [preview]);
  return snapshot;
}
