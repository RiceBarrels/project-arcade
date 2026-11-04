import { isSearchable, parseCell, roundSpot, SEARCH_MAX, type Cell } from "@/lib/location";
import { formatAreaLabel } from "./area-label";
import { isRow, osmAddresses, osmArea, osmStreetAddress } from "./osm";
import { cleanText } from "./text";
import type { AddressResult, GeocodeErrorCode, GeocodeResponse } from "./types";

// The listing form's geocoding, in the browser (components/listing/address-field.tsx).
// The visitor's browser asks the public Nominatim (OpenStreetMap) itself; our
// /api/geocode (LocationIQ on our server, app/api/geocode/route.ts) is the
// fallback. Nominatim's usage policy (https://operations.osmfoundation.org/policies/nominatim/)
// binds every call here:
// - Only what the person asks for: a search when they press Enter or Search
//   (never while typing: autocomplete is banned), the address when they tap
//   "Use this spot", the area name once their spot is confirmed. Nothing on
//   page load, on a map move or for their current location; nothing in the
//   background; never a retry.
// - One queue for the whole browser: starts at least 1.1 s apart and one
//   request at a time. Across tabs too where the browser has Web Locks (the
//   last start is kept in localStorage); else per tab.
// - Answers are kept for the session (the same words, the same point, the
//   same cell are asked once).
// - Plain GETs with no headers of ours and the page's own Referer
//   (Referrer-Policy strict-origin, next.config.ts: it identifies the site;
//   never no-referrer), no cookies, format=jsonv2, accept-language=en (the
//   address and area name are stored and shown to everyone).
// - Less personal data: the "Use this spot" point is rounded to 3 decimals
//   (about 110 m) and asked at street level (zoom 17, layer=address); the
//   lender adds the house number. Its label never starts with a building's,
//   shop's or tenant's own name (./osm.ts osmStreetAddress, as on our
//   server's LocationIQ fallback). The area name is asked for the public
//   cell's centre, never the spot.
// - A switch (GEOCODER_BROWSER, read on the server and passed down): off,
//   everything goes to our server. A refusal or outage (403, 429, 5xx, a
//   fetch that fails, as a blocked reply may lack CORS, a timeout, a reply
//   that isn't JSON) sends that call to our server instead, and every call
//   after it for the rest of the session.
// - Nothing found is no_match, not a failure, and is kept: a search's [], or
//   Nominatim's {"error":"Unable to geocode"}. Any other reply (another error,
//   string or object, a list where an object belongs, an answer with nothing
//   usable in it) is treated as an outage: that call goes to our server, and
//   it is never kept as no_match.
// The server treats what comes back from here (the address, the area name)
// as the person's own input (components/listing/shared.ts).

const NOMINATIM = "https://nominatim.openstreetmap.org/";
const SPACING_MS = 1100;
const TIMEOUT_MS = 5000;
const MAX_RESULTS = 5;
/** The Web Lock that makes the queue one per browser, and where its last start is kept. */
const LOCK = "pa-nominatim";
const LAST_KEY = "pa:nominatim:last";
/** This session falls back to our server (sessionStorage). */
const FALLBACK_KEY = "pa:geocoder:fallback";

export type BrowserResult<T> = { ok: true; value: T } | { ok: false; error: GeocodeErrorCode };

/** The public area name for the cell in use; autoWide: the fine cell had no local name, so the wide cell is shown. */
export type AreaLabel = { label: string; cell: Cell; autoWide: boolean };

export interface BrowserGeocoder {
  /** Enter or the Search button only (never while typing). At most 5 places; no_match when none. */
  search(q: string, signal?: AbortSignal): Promise<BrowserResult<AddressResult[]>>;
  /** "Use this spot": the street address near the point (sent rounded to 3 decimals). no_match when none. */
  reverseSpot(lat: number, lng: number, signal?: AbortSignal): Promise<BrowserResult<string>>;
  /** The caller's public cells for the spot (our server: kind "cell", no provider); `item`: the listing being edited. */
  cells(address: string, lat: number, lng: number, signal?: AbortSignal, item?: string): Promise<BrowserResult<{ cell: Cell; wideCell: Cell }>>;
  /**
   * The area name, once the spot is confirmed: for the wide cell when `wide`; else for the fine cell,
   * and for the wide cell too when the fine one has no local name (autoWide). null: our server names it
   * when the listing is saved (fallback, or nothing found here).
   */
  areaLabel(cells: { cell: Cell; wideCell: Cell }, wide: boolean, signal?: AbortSignal): Promise<BrowserResult<AreaLabel | null>>;
  /** Who answers now: the browser's Nominatim (credit OpenStreetMap) or our server. */
  via(): "nominatim" | "server";
}

/** What the module uses from the browser (replaced in tests). */
export type BrowserDeps = {
  fetch: typeof fetch;
  now: () => number;
  /** Waits `ms`; rejects when `signal` aborts first. */
  sleep: (ms: number, signal?: AbortSignal) => Promise<void>;
  /** Getters: reading window.localStorage itself can throw (blocked site data). */
  local: () => Storage | null;
  session: () => Storage | null;
  locks: LockManager | null;
  /** How long a Nominatim call may take (5 s; shorter in tests). */
  timeoutMs?: number;
};

/** Every call rejects with this when the caller's signal aborts (a newer action replaced it). */
const aborted = () => new DOMException("The lookup was cancelled", "AbortError");

function realSleep(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(aborted());
    const stop = () => {
      clearTimeout(timer);
      reject(aborted());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal?.addEventListener("abort", stop, { once: true });
  });
}

/** Storage that may be missing or throw (private mode, blocked site data): every access guarded. */
function store(get: () => Storage | null) {
  return {
    read(key: string) {
      try {
        return get()?.getItem(key) ?? null;
      } catch {
        return null;
      }
    },
    write(key: string, value: string) {
      try {
        get()?.setItem(key, value);
      } catch {
        // In memory only.
      }
    },
  };
}

const normal = (s: string) => cleanText(s, SEARCH_MAX).replace(/\s+/g, " ").trim();
const cellKey = (c: Cell) => `${c.step}|${c.lat}|${c.lng}`;
const no = (error: GeocodeErrorCode) => ({ ok: false as const, error });
const yes = <T>(value: T) => ({ ok: true as const, value });

/** What a Nominatim call came back with: its JSON, or a refusal or outage (go to our server). */
type Reply = { data: unknown } | { blocked: true };

/** Nominatim's "nothing here" ({"error":"Unable to geocode"}), told apart from every other error. */
const NOTHING = /unable to geocode/i;

/** How a reply's `error` reads: none, "nothing here" (no_match), or anything else (an outage). */
function errorIn(data: unknown): "none" | "nothing" | "other" {
  if (!isRow(data) || !("error" in data)) return "none";
  return typeof data.error === "string" && NOTHING.test(data.error) ? "nothing" : "other";
}

export function createBrowserGeocoder(nominatim: boolean, deps: BrowserDeps): BrowserGeocoder & { off(): void } {
  const local = store(deps.local);
  const session = store(deps.session);
  let mode: "nominatim" | "server" = nominatim && session.read(FALLBACK_KEY) !== "1" ? "nominatim" : "server";
  const fallBack = () => {
    mode = "server";
    session.write(FALLBACK_KEY, "1");
  };

  // The queue: one at a time in this tab, and through the Web Lock one at a time in the browser.
  let tail: Promise<unknown> = Promise.resolve();
  let lastStart = 0;
  function inTurn<T>(work: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    const go = async () => {
      if (signal?.aborted) throw aborted();
      const kept = Number(local.read(LAST_KEY)) || 0;
      const wait = Math.max(lastStart, kept) + SPACING_MS - deps.now();
      if (wait > 0) await deps.sleep(wait, signal);
      lastStart = deps.now();
      local.write(LAST_KEY, String(lastStart));
      return work();
    };
    const run = (): Promise<T> => (deps.locks ? (deps.locks.request(LOCK, signal ? { signal } : {}, go) as Promise<T>) : go());
    const p = tail.then(run, run) as Promise<T>;
    tail = p.catch(() => {});
    if (!signal) return p;
    // A caller that gave up hears so at once; its turn, when it comes, sends nothing.
    return new Promise<T>((resolve, reject) => {
      const stop = () => reject(aborted());
      if (signal.aborted) return stop();
      signal.addEventListener("abort", stop, { once: true });
      p.then(resolve, reject).finally(() => signal.removeEventListener("abort", stop));
    });
  }

  /** One Nominatim GET in its turn. */
  function ask(path: "search" | "reverse", params: Record<string, string>, signal?: AbortSignal): Promise<Reply> {
    return inTurn(async () => {
      const url = new URL(path, NOMINATIM);
      for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("accept-language", "en");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), deps.timeoutMs ?? TIMEOUT_MS);
      const stop = () => controller.abort();
      signal?.addEventListener("abort", stop, { once: true });
      try {
        const res = await deps.fetch(url, { method: "GET", credentials: "omit", redirect: "error", signal: controller.signal });
        if (!res.ok || !(res.headers.get("content-type") ?? "").includes("json")) {
          await res.body?.cancel().catch(() => {});
          return { blocked: true as const };
        }
        return { data: await res.json() };
      } catch {
        if (signal?.aborted) throw aborted();
        return { blocked: true as const };
      } finally {
        clearTimeout(timer);
        signal?.removeEventListener("abort", stop);
      }
    }, signal);
  }

  /** Our /api/geocode (LocationIQ, behind sign-in and its own daily caps). Any reply that isn't its JSON is unavailable. */
  async function server(body: object, signal?: AbortSignal): Promise<GeocodeResponse> {
    try {
      const res = await deps.fetch("/api/geocode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal,
        cache: "no-store",
      });
      if (!(res.headers.get("content-type") ?? "").includes("application/json")) return { ok: false, error: "unavailable" };
      const data = (await res.json()) as GeocodeResponse;
      return data && typeof data === "object" && "ok" in data ? data : { ok: false, error: "unavailable" };
    } catch {
      if (signal?.aborted) throw aborted();
      return { ok: false, error: "unavailable" };
    }
  }

  // Answers kept for the session; the same question while one is on its way waits for it.
  const searches = new Map<string, BrowserResult<AddressResult[]>>();
  const spots = new Map<string, BrowserResult<string>>();
  const labels = new Map<string, { label: string; rural: boolean } | null>();
  // The same question asked again while it is on its way shares that lookup. The lookup runs under its own
  // signal, and each caller waits on its own: one that gives up stops waiting at once without failing the
  // others, and the lookup itself stops (and is forgotten at once, so a new caller starts a new one) only when
  // every caller has given up. A caller without a signal never gives up.
  type Shared = { work: Promise<unknown>; stop: AbortController; waiting: number; forever: boolean };
  const pending = new Map<string, Shared>();
  function once<T>(key: string, signal: AbortSignal | undefined, work: (signal: AbortSignal) => Promise<T>): Promise<T> {
    let shared = pending.get(key);
    if (!shared) {
      const stop = new AbortController();
      const entry: Shared = { work: Promise.resolve(), stop, waiting: 0, forever: false };
      entry.work = work(stop.signal).finally(() => {
        if (pending.get(key) === entry) pending.delete(key);
      });
      pending.set(key, entry);
      shared = entry;
    }
    const entry = shared;
    const result = entry.work as Promise<T>;
    if (!signal) {
      entry.forever = true;
      return result;
    }
    entry.waiting++;
    return new Promise<T>((resolve, reject) => {
      const giveUp = () => {
        reject(aborted());
        entry.waiting--;
        if (entry.waiting === 0 && !entry.forever) {
          if (pending.get(key) === entry) pending.delete(key);
          entry.stop.abort();
        }
      };
      if (signal.aborted) return giveUp();
      signal.addEventListener("abort", giveUp, { once: true });
      result.then(resolve, reject).finally(() => signal.removeEventListener("abort", giveUp));
    });
  }
  /** Keeps answers and no_match, never a failure (asked again on the next press). */
  const keep = <T>(map: Map<string, BrowserResult<T>>, key: string, r: BrowserResult<T>) => {
    if (r.ok || r.error === "no_match") map.set(key, r);
    return r;
  };

  async function search(q: string, signal?: AbortSignal): Promise<BrowserResult<AddressResult[]>> {
    const words = normal(q);
    if (!isSearchable(words)) return no("invalid");
    const key = words.toLowerCase();
    const known = searches.get(key);
    if (known) return known;
    return once(`s:${key}`, signal, async (signal) => {
      if (mode === "nominatim") {
        const r = await ask("search", { q: words, limit: String(MAX_RESULTS), addressdetails: "0" }, signal);
        if ("data" in r) {
          if (Array.isArray(r.data)) {
            const found = osmAddresses(r.data, MAX_RESULTS);
            if (found.length) return keep(searches, key, yes(found));
            // [] is nothing found; places that are all unusable are not.
            if (r.data.length === 0) return keep(searches, key, no("no_match"));
          } else if (errorIn(r.data) === "nothing") return keep(searches, key, no("no_match"));
        }
        fallBack();
      }
      const res = await server({ kind: "search", q: words }, signal);
      return keep(searches, key, res.ok ? ("results" in res && res.results.length ? yes(res.results) : no("no_match")) : no(res.error));
    });
  }

  async function reverseSpot(lat: number, lng: number, signal?: AbortSignal): Promise<BrowserResult<string>> {
    // About 110 m (lib/location.ts roundSpot); our server rounds again, whatever it is sent.
    const at = { lat: roundSpot(lat), lng: roundSpot(lng) };
    if (!Number.isFinite(at.lat) || !Number.isFinite(at.lng) || Math.abs(at.lat) > 90 || Math.abs(at.lng) > 180) return no("invalid");
    const key = `${at.lat},${at.lng}`;
    const known = spots.get(key);
    if (known) return known;
    return once(`r:${key}`, signal, async (signal) => {
      if (mode === "nominatim") {
        const r = await ask("reverse", { lat: String(at.lat), lon: String(at.lng), zoom: "17", layer: "address", addressdetails: "1" }, signal);
        if ("data" in r && isRow(r.data)) {
          const error = errorIn(r.data);
          if (error === "nothing") return keep(spots, key, no("no_match"));
          // The address object tells the place's own name apart from its number and road.
          const found = error === "none" ? osmStreetAddress(r.data) : null;
          if (found?.ok) return keep(spots, key, yes(found.value.label));
          // Only a place's own name there: no match, kept for this rounded point (no new lookup, nothing counted),
          // and Nominatim stays in use.
          if (found?.why === "no_address") return keep(spots, key, no("no_match"));
        }
        fallBack();
      }
      // The same rounded point to our server: the lender adds the house number either way.
      const res = await server({ kind: "reverse", lat: at.lat, lng: at.lng }, signal);
      if (!res.ok) return keep(spots, key, no(res.error));
      const label = "results" in res ? res.results[0]?.label : undefined;
      return keep(spots, key, label ? yes(label) : no("no_match"));
    });
  }

  async function cells(address: string, lat: number, lng: number, signal?: AbortSignal, item?: string): Promise<BrowserResult<{ cell: Cell; wideCell: Cell }>> {
    const res = await server(item ? { kind: "cell", address, lat, lng, item } : { kind: "cell", address, lat, lng }, signal);
    if (!res.ok) return no(res.error);
    if (!("cell" in res)) return no("unavailable");
    const cell = parseCell(res.cell?.lat, res.cell?.lng, res.cell?.step);
    const wideCell = parseCell(res.wideCell?.lat, res.wideCell?.lng, res.wideCell?.step);
    return cell && wideCell ? yes({ cell, wideCell }) : no("unavailable");
  }

  /** The name for one cell here: { label, rural }, null when Nominatim has none, "server" when our server must name it. */
  async function nameOf(cell: Cell, signal?: AbortSignal): Promise<{ label: string; rural: boolean } | null | "server"> {
    const key = cellKey(cell);
    if (labels.has(key)) return labels.get(key)!;
    if (mode !== "nominatim") return "server";
    return once(`l:${key}`, signal, async (signal) => {
      const r = await ask("reverse", { lat: String(cell.lat), lon: String(cell.lng), zoom: "14", layer: "address", addressdetails: "1" }, signal);
      const error = "data" in r ? errorIn(r.data) : "other";
      // Nothing there (or names that make no label): our server names it; kept, so it isn't asked again.
      if (error === "nothing") {
        labels.set(key, null);
        return null;
      }
      if (!("data" in r) || error === "other" || !isRow(r.data) || !isRow(r.data.address)) {
        fallBack();
        return "server" as const;
      }
      const named = formatAreaLabel(osmArea(r.data.address));
      labels.set(key, named);
      return named;
    });
  }

  async function areaLabel(c: { cell: Cell; wideCell: Cell }, wide: boolean, signal?: AbortSignal): Promise<BrowserResult<AreaLabel | null>> {
    const wideName = async (autoWide: boolean) => {
      const w = await nameOf(c.wideCell, signal);
      return yes(w && w !== "server" ? { label: w.label, cell: c.wideCell, autoWide } : null);
    };
    if (wide) return wideName(false);
    const fine = await nameOf(c.cell, signal);
    if (fine === "server") return yes(null);
    // Nothing at all around the fine cell (open water, a remote coast): the wider area may have a name.
    if (!fine) return wideName(true);
    return fine.rural ? wideName(true) : yes({ label: fine.label, cell: c.cell, autoWide: false });
  }

  return { search, reverseSpot, cells, areaLabel, via: () => mode, off: () => void (mode = "server") };
}

let shared: (BrowserGeocoder & { off(): void }) | null = null;

/** The one geocoder of this tab. `nominatim`: the server's switch (GEOCODER_BROWSER), passed down from the page; off stays off. */
export function browserGeocoder(nominatim: boolean): BrowserGeocoder {
  shared ??= createBrowserGeocoder(nominatim, {
    fetch: (...a) => fetch(...a),
    now: () => Date.now(),
    sleep: realSleep,
    local: () => (typeof window === "undefined" ? null : window.localStorage),
    session: () => (typeof window === "undefined" ? null : window.sessionStorage),
    locks: typeof navigator !== "undefined" && "locks" in navigator ? navigator.locks : null,
  });
  if (!nominatim) shared.off();
  return shared;
}
