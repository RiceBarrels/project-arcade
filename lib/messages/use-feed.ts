"use client";

import { useEffect } from "react";
import type { FeedPage, FeedPoll } from "@/components/messages/types";
import { isUuid, POLL_CONVERSATION_MS } from "@/lib/domain";
import { applyDelta, applyPage, newestSeqOf } from "@/lib/messages/store";

// Live updates for one open chat while there is no realtime (3.11): a GET of
// /api/messages/<id>?after=<newestSeq> every POLL_CONVERSATION_MS, and at once
// when the route shows, the window gets focus, the tab becomes visible or the
// network comes back. In an effect, so a hidden route (Activity) stops polling;
// a hidden tab skips its ticks; a 401 (signed out) stops it for good (M3).
// The preview chat never polls.

const inflight = new Set<string>();

/** Poll one chat now and merge what came (also after a block or any change you know of). false when signed out. */
export async function pollNow(conversationId: string): Promise<boolean> {
  if (!isUuid(conversationId) || inflight.has(conversationId)) return true;
  inflight.add(conversationId);
  try {
    const res = await fetch(`/api/messages/${conversationId}?after=${newestSeqOf(conversationId)}`, { cache: "no-store" });
    if (res.status === 401) return false;
    if (!res.ok) return true;
    const body = (await res.json()) as FeedPoll;
    if (body.changed) applyDelta(conversationId, body);
    return true;
  } catch {
    return true;
  } finally {
    inflight.delete(conversationId);
  }
}

/**
 * "Show earlier messages": the page before `before` (ConversationView.olderCursor), merged into the
 * store. `query` adds preview parameters ("as=lender&state=ok"). true when a page came.
 */
export async function loadOlder(conversationId: string, before: number, query = ""): Promise<boolean> {
  try {
    const res = await fetch(`/api/messages/${encodeURIComponent(conversationId)}?before=${before}${query ? `&${query}` : ""}`, { cache: "no-store" });
    if (!res.ok) return false;
    applyPage(conversationId, (await res.json()) as FeedPage);
    return true;
  } catch {
    return false;
  }
}

/** Keep an open chat up to date while it is the active route (call it in the chat component). */
export function useFeed(conversationId: string, enabled = true) {
  useEffect(() => {
    if (!enabled || !isUuid(conversationId)) return;
    let stopped = false;
    const tick = () => {
      if (stopped || document.visibilityState !== "visible") return;
      void pollNow(conversationId).then((signedIn) => {
        if (!signedIn) stop();
      });
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    const timer = setInterval(tick, POLL_CONVERSATION_MS);
    window.addEventListener("focus", tick);
    window.addEventListener("online", tick);
    document.addEventListener("visibilitychange", onVisible);
    function stop() {
      stopped = true;
      clearInterval(timer);
      window.removeEventListener("focus", tick);
      window.removeEventListener("online", tick);
      document.removeEventListener("visibilitychange", onVisible);
    }
    tick();
    return stop;
  }, [conversationId, enabled]);
}
