import { sessionUserId } from "@/lib/session-cookie";

/*
 * What this device last saw of a page, shown dimmed while the page loads
 * (docs/next-batch-plan.md, part C; the privacy page names it). Browser only.
 * - Data, never HTML: each page saves an explicit allow-list of fields
 *   (components/last-seen/*), and the same view renders it.
 * - Signed-in members only, one member per device: the owner record holds a
 *   hash of the signed-in member's id (CacheOwner sets it from the server's
 *   answer). A copy is read or written only while the session cookie's member
 *   is that owner; anything else reads nothing, and a different member clears
 *   everything.
 * - Item pages are keyed by a hash of the item id, so an entry holds no id
 *   (only a first photo's public path has one, as in the page's HTML).
 * - A copy older than MAX_AGE is never shown. Expired entries are deleted at
 *   the next full load (setSeenOwner sweeps once per document), at the next
 *   save of any copy, or right after a read finds one.
 * - At most ITEM_CAP item pages, the oldest dropped at save.
 * - Everything sits under one prefix: clearSeen drops it all (sign-out,
 *   account deletion, a new sign-in, another member). A new VERSION drops
 *   every older entry at the next sweep.
 * Every storage access is guarded: private windows, full or blocked storage
 * and Safari's clearing only mean no copy.
 */

const ROOT = "pa:seen:";
const VERSION = "v1";
const PREFIX = `${ROOT}${VERSION}:`;
const OWNER = `${PREFIX}owner`;
export const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const ITEM_CAP = 20;

export type SeenPage = "item" | "me" | "lending" | "queue";
type Entry = { at: number; d: unknown };

/** Short, stable, not reversible in practice for random ids (two 32-bit FNV-style hashes). */
function hash(s: string): string {
  let a = 0x811c9dc5;
  let b = 0x9747b28c;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x5bd1e995);
    b ^= b >>> 15;
  }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
}

/** The storage key of one page's copy, in one language. Item pages need the item's id. */
export function seenKey(page: SeenPage, locale: string, itemId?: string): string | null {
  if (page !== "item") return `${PREFIX}${page}:${locale}`;
  return itemId ? `${PREFIX}item:${locale}:${hash(itemId)}` : null;
}

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function keys(s: Storage): string[] {
  const out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k?.startsWith(ROOT)) out.push(k);
  }
  return out;
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
/** Parsed entries by key, memoized by their raw string, so a read returns the same object until it changes. */
const memo = new Map<string, { raw: string; entry: Entry | null }>();

export function subscribeSeen(onChange: () => void): () => void {
  listeners.add(onChange);
  // Another tab signed out, or saved: read again.
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key.startsWith(ROOT)) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** The gate: a member is signed in per the cookie, and they are the owner of this device's copies. */
function gateOpen(s: Storage): boolean {
  const uid = sessionUserId();
  if (!uid) return false;
  try {
    return s.getItem(OWNER) === hash(uid);
  } catch {
    return false;
  }
}

function parse(key: string, raw: string): Entry | null {
  const hit = memo.get(key);
  if (hit?.raw === raw) return hit.entry;
  let entry: Entry | null = null;
  try {
    const v = JSON.parse(raw) as Partial<Entry> | null;
    if (v && typeof v.at === "number" && v.d !== undefined) entry = { at: v.at, d: v.d };
  } catch {
    entry = null;
  }
  memo.set(key, { raw, entry });
  return entry;
}

const expired = (e: Entry, now: number) => !(now - e.at < MAX_AGE_MS) || e.at > now + 60_000;

/** Stands for a copy that exists but may not show (too old, or malformed): the reader deletes it after rendering. */
export const STALE = Symbol("stale");

/**
 * The copy under `key` for the current member: its data, STALE (delete it after this render, with dropSeen),
 * or null (none, or not this member's). Stable between calls while nothing changes, for useSyncExternalStore.
 */
export function readSeen(key: string | null): unknown | typeof STALE | null {
  const s = storage();
  if (!s || !key || !gateOpen(s)) return null;
  let raw: string | null;
  try {
    raw = s.getItem(key);
  } catch {
    return null;
  }
  if (raw === null) return null;
  const entry = parse(key, raw);
  if (!entry || expired(entry, Date.now())) return STALE;
  return entry.d;
}

/** Delete one copy (one found STALE). */
export function dropSeen(key: string) {
  const s = storage();
  if (!s) return;
  try {
    s.removeItem(key);
  } catch {
    // Nothing to do.
  }
  memo.delete(key);
  notify();
}

/** Drop older versions, expired and malformed entries, and item pages beyond ITEM_CAP (oldest first). */
function sweep(s: Storage) {
  const now = Date.now();
  const items: { k: string; at: number }[] = [];
  for (const k of keys(s)) {
    try {
      if (!k.startsWith(PREFIX)) {
        s.removeItem(k);
        continue;
      }
      if (k === OWNER) continue;
      const raw = s.getItem(k);
      const entry = raw === null ? null : parse(k, raw);
      if (!entry || expired(entry, now)) {
        s.removeItem(k);
        memo.delete(k);
      } else if (k.startsWith(`${PREFIX}item:`)) items.push({ k, at: entry.at });
    } catch {
      // Keep going.
    }
  }
  items.sort((a, b) => b.at - a.at);
  for (const { k } of items.slice(ITEM_CAP)) {
    try {
      s.removeItem(k);
      memo.delete(k);
    } catch {
      // Keep going.
    }
  }
}

/**
 * Save a page's copy (its allow-listed data) for the current member. Nothing is written unless the gate is
 * open. Returns whether it was written, so a save made before the owner is known can try again.
 */
export function saveSeen(key: string | null, data: unknown): boolean {
  const s = storage();
  if (!s || !key || !gateOpen(s)) return false;
  try {
    s.setItem(key, JSON.stringify({ at: Date.now(), d: data } satisfies Entry));
  } catch {
    // Full or blocked: make room by sweeping, and give up on this one.
    sweep(s);
    return false;
  }
  sweep(s);
  notify();
  return true;
}

/** Delete every copy and the owner record. */
export function clearSeen() {
  const s = storage();
  memo.clear();
  if (s) {
    for (const k of keys(s)) {
      try {
        s.removeItem(k);
      } catch {
        // Keep going.
      }
    }
  }
  notify();
}

let sweptThisDocument = false;

/**
 * The server's answer to "who is signed in" (CacheOwner, on every render of the header's user slot):
 * null clears everything; a different member clears everything and becomes the owner. Sweeps once per
 * document.
 */
export function setSeenOwner(uid: string | null) {
  const s = storage();
  if (!s) return;
  if (!uid) {
    let any = false;
    try {
      any = keys(s).length > 0;
    } catch {
      any = true;
    }
    if (any) clearSeen();
    return;
  }
  const h = hash(uid);
  let owner: string | null = null;
  try {
    owner = s.getItem(OWNER);
  } catch {
    return;
  }
  if (owner !== h) {
    clearSeen();
    try {
      s.setItem(OWNER, h);
    } catch {
      return;
    }
    notify();
  }
  if (!sweptThisDocument) {
    sweptThisDocument = true;
    sweep(s);
  }
}
