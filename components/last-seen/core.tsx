"use client";

import { Component, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useT } from "@/i18n/client";
import type { Translator } from "@/i18n/core";
import { dropSeen, readSeen, saveSeen, seenKey, setSeenOwner, STALE, subscribeSeen, type SeenPage } from "@/lib/last-seen";

/*
 * The last-seen copy on a page (docs/next-batch-plan.md, part C; storage in lib/last-seen.ts).
 * A page puts LastSeen next to its Suspense boundary, both inside one [data-last-seen-scope]:
 *
 *   <div data-last-seen-scope="">
 *     <LendingLastSeen />
 *     <Suspense fallback={<p className="sr-only">Loading…</p>}>
 *       <div data-last-seen-fresh="">...<SaveLastSeen page="lending" data={allowListed} /></div>
 *     </Suspense>
 *   </div>
 *
 * The server and the hydration pass render the copy's element empty, so hydration is clean; right
 * after, it renders the copy from storage (on a client navigation, in the first frame). A fallback's
 * client components never run on a cold load, which is why the copy sits beside the boundary.
 * globals.css hides it the moment [data-last-seen-fresh] is in the same scope (also HTML streamed in
 * before hydration), and it renders nothing once fresh content has mounted. The copy is inert: nothing
 * in it takes focus or responds, and it is out of the accessibility tree (the fallback's sr-only
 * "Loading…" speaks for the area).
 */

/** Renders nothing if the copy fails to render (a stored shape from an older version, say). */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const serverSnapshot = () => null;
const FRESH = "[data-last-seen-fresh]";

/** The copy of one page. `render` gets the stored data (its allow-list type) and the client translator. */
export function LastSeen<T>({ page, itemId, render }: { page: SeenPage; itemId?: string; render: (data: T, t: Translator) => ReactNode }) {
  const t = useT();
  const key = seenKey(page, t.locale, itemId);
  const data = useSyncExternalStore(subscribeSeen, () => readSeen(key), serverSnapshot);
  const ref = useRef<HTMLDivElement>(null);
  const [fresh, setFresh] = useState(false);

  // Fresh content in the scope already (its HTML came first) or later: render nothing from then on.
  useLayoutEffect(() => {
    const scope = ref.current?.closest("[data-last-seen-scope]");
    if (!scope) return;
    if (scope.querySelector(FRESH)) {
      setFresh(true);
      return;
    }
    const watch = new MutationObserver(() => {
      if (scope.querySelector(FRESH)) {
        setFresh(true);
        watch.disconnect();
      }
    });
    watch.observe(scope, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  // A copy too old to show (or unreadable): delete it, after this render. Read again first: fresh content
  // mounted in the same commit may have saved over it already (SaveLastSeen's effect runs first).
  useEffect(() => {
    if (data === STALE && key && readSeen(key) === STALE) dropSeen(key);
  }, [data, key]);

  const show = !fresh && data !== null && data !== STALE;
  return (
    <div ref={ref} data-last-seen="" inert>
      {show && <Quiet>{render(data as T, t)}</Quiet>}
    </div>
  );
}

/**
 * Saves this page's copy after it commits: `data` is the page's allow-list, never more. Nothing is
 * written unless a member is signed in and owns this device's copies; a save made before CacheOwner has
 * recorded the owner (it streams in with the header) tries again when it has.
 */
export function SaveLastSeen({ page, itemId, data }: { page: SeenPage; itemId?: string; data: unknown }) {
  const t = useT();
  const key = seenKey(page, t.locale, itemId);
  const json = JSON.stringify(data);
  useEffect(() => {
    const value = JSON.parse(json) as unknown;
    if (saveSeen(key, value)) return;
    let busy = false;
    let done = false;
    const off = subscribeSeen(() => {
      if (busy || done) return;
      busy = true;
      done = saveSeen(key, value);
      busy = false;
      if (done) off();
    });
    return off;
  }, [key, json]);
  return null;
}

/**
 * The server's answer to who is signed in (the header's user slot, on every full load and refresh):
 * null clears every copy on this device, another member clears them and becomes the owner. Not
 * rendered when that read failed (the slot renders nothing), so an outage changes nothing.
 */
export function CacheOwner({ uid }: { uid: string | null }) {
  useEffect(() => {
    setSeenOwner(uid);
  }, [uid]);
  return null;
}
