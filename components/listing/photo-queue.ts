"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_PHOTOS } from "@/components/listing/shared";
import { photoProblem, preparePhoto } from "@/components/listing/photos";

// The listing form's photos (components/photo-picker.tsx shows them). A
// picked photo is prepared at once (components/listing/photos.ts: redrawn,
// no EXIF block, at most 2 MB), one at a time, and only the prepared copy is
// ever shown or uploaded: its preview is the browser's own URL for that copy,
// released when the photo is removed or the form goes. The list's order is
// the listing's photo order (the first is the cover). On an edit the photos
// already on the listing are in the same list, by their storage path.
// Every entry has a kind, so another kind of media can join the list later.

export type MediaStatus = "preparing" | "ready" | "error" | "uploading" | "uploaded" | "failed";

export interface MediaItem {
  key: string;
  kind: "photo";
  status: MediaStatus;
  /** A photo already on the listing (edit), or one uploaded by this form: its storage path. */
  path?: string;
  /** The prepared copy of a new photo (what is uploaded). */
  blob?: Blob;
  /** What the thumbnail shows: the prepared copy, or the stored photo. Empty while preparing. */
  url: string;
  /** Why preparing failed (an English source string). */
  problem?: string;
  /** The picked file, kept only to prepare it again after a failure; never shown or sent. */
  file?: File;
}

// Keys: a photo already on the listing is keyed by its storage path (the same on the server's page and
// in the browser, which a counter isn't: hydration would see "m10" against "m1"); a new pick by a
// counter, as picks only ever happen in the browser.
let next = 0;
const newKey = () => `m${++next}`;
const storedKey = (path: string) => `stored:${path}`;

export function usePhotoQueue(initial: { path: string; url: string }[]) {
  const [items, setItems] = useState<MediaItem[]>(() =>
    initial.map(({ path, url }) => ({ key: storedKey(path), kind: "photo", status: "ready", path, url })),
  );
  // The list as last rendered, for the effect that brings previews back (below).
  const current = useRef(items);
  useEffect(() => {
    current.current = items;
  });
  const urls = useRef(new Set<string>());
  const waiting = useRef<{ key: string; file: File }[]>([]);
  // Photos removed while still being prepared: their copy is dropped when it is ready.
  const removed = useRef(new Set<string>());
  const busy = useRef(false);
  // The form is still there (a copy prepared after it went gets no preview URL).
  const live = useRef(true);
  // The photo being prepared right now (it may finish after the page was hidden and shown again).
  const inflight = useRef<string | null>(null);

  const release = useCallback((url: string) => {
    if (!urls.current.has(url)) return;
    URL.revokeObjectURL(url);
    urls.current.delete(url);
  }, []);

  const patch = useCallback((key: string, change: Partial<MediaItem>) => {
    setItems((list) => list.map((m) => (m.key === key ? { ...m, ...change } : m)));
  }, []);

  // One photo prepared at a time (each is a full decode on a canvas).
  const pump = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      for (let job = waiting.current.shift(); job; job = waiting.current.shift()) {
        const { key, file } = job;
        try {
          inflight.current = key;
          const blob = await preparePhoto(file).finally(() => {
            inflight.current = null;
          });
          if (!live.current) return;
          if (removed.current.delete(key)) continue;
          const url = URL.createObjectURL(blob);
          urls.current.add(url);
          patch(key, { status: "ready", blob, url, problem: undefined, file: undefined });
        } catch (e) {
          if (removed.current.delete(key)) continue;
          patch(key, { status: "error", problem: e instanceof Error ? e.message : undefined });
        }
      }
    } finally {
      busy.current = false;
    }
  }, [patch]);

  useEffect(() => {
    live.current = true;
    const created = urls.current;
    // Shown again (Next keeps a page and brings it back on Back): its previews were released when it
    // was hidden, and a photo still being prepared then was dropped from the queue. The prepared
    // copies are still here: new previews for them, and those photos prepared again.
    let active = true;
    queueMicrotask(() => {
      // This showing only (a quick hide and show again must not make two previews of one photo).
      if (!active) return;
      const fresh = new Map<string, string>();
      for (const m of current.current) {
        if (m.blob && !created.has(m.url)) {
          const url = URL.createObjectURL(m.blob);
          created.add(url);
          fresh.set(m.key, url);
        }
        const queued = waiting.current.some((j) => j.key === m.key) || inflight.current === m.key;
        if (m.status === "preparing" && m.file && !queued) waiting.current.push({ key: m.key, file: m.file });
      }
      if (fresh.size) setItems((list) => list.map((m) => (fresh.has(m.key) ? { ...m, url: fresh.get(m.key)! } : m)));
      if (waiting.current.length) void pump();
    });
    return () => {
      active = false;
      live.current = false;
      waiting.current = [];
      for (const u of created) URL.revokeObjectURL(u);
      created.clear();
    };
  }, [pump]);

  /** Adds picked files after the ones there (up to the limit). Returns why not, or null. */
  const add = useCallback(
    (files: File[], count: number): string | null => {
      const bad = files.map(photoProblem).find(Boolean);
      if (bad) return bad;
      if (count + files.length > MAX_PHOTOS) return "You can add up to 8 photos. Please choose fewer.";
      const added = files.map((file) => ({ key: newKey(), kind: "photo" as const, status: "preparing" as const, url: "", file }));
      setItems((list) => [...list, ...added]);
      waiting.current.push(...added.map(({ key, file }) => ({ key, file })));
      void pump();
      return null;
    },
    [pump],
  );

  const remove = useCallback(
    (key: string, list: MediaItem[]) => {
      waiting.current = waiting.current.filter((j) => j.key !== key);
      const gone = list.find((m) => m.key === key);
      if (gone?.status === "preparing") removed.current.add(key);
      if (gone?.url) release(gone.url);
      setItems((cur) => cur.filter((m) => m.key !== key));
    },
    [release],
  );

  const makeCover = useCallback((key: string) => {
    setItems((list) => {
      const m = list.find((x) => x.key === key);
      return m ? [m, ...list.filter((x) => x.key !== key)] : list;
    });
  }, []);

  const retry = useCallback(
    (key: string, list: MediaItem[]) => {
      const m = list.find((x) => x.key === key);
      if (!m?.file) return;
      // Queued here, not inside a state update (which may run twice in development).
      waiting.current.push({ key, file: m.file });
      setItems((cur) => cur.map((x) => (x.key === key ? { ...x, status: "preparing", problem: undefined } : x)));
      void pump();
    },
    [pump],
  );

  return { items, add, remove, makeCover, retry, patch };
}
