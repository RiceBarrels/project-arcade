// Item locations (the meeting address, supabase/23). Types, parsers and plain
// arithmetic (no I/O): safe on the server and in the browser.
//
// - The exact point (LatLng) is the lender's meeting address. It is private
//   (item_locations, owner only) and is never shown to anyone else.
// - A Cell is the public area: a point on a 0.01 or 0.05 degree grid that the
//   database shifts by a secret offset for each lender. Only the database
//   computes cells (item_location_cell, items.approx_*); nothing here turns a
//   point into a cell, on purpose. parseCell is the only way to make one, so an
//   exact point can never be passed where a public cell is expected (a label
//   cache key, the map).
// - The visitor's own position (Near me, the Nearest sort, Near you) is used
//   only in the browser, rounded with roundTo; it is never sent anywhere.

export type LatLng = { lat: number; lng: number };

export type CellStep = 0.01 | 0.05;
export type Cell = LatLng & { step: CellStep; readonly __cell: unique symbol };

/** The meeting address as typed or picked: 3 to 200 characters, one line (supabase/23 checks the same). */
export const ADDRESS_MIN = 3;
export const ADDRESS_MAX = 200;

/** Words sent to the geocoder's search, counted in characters (code points): at least 3, or 2 with Chinese, Japanese or Korean in them (whole place names, such as 東京). */
export const SEARCH_MIN = 3;
export const SEARCH_MIN_CJK = 2;
export const SEARCH_MAX = 200;

const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/** Long enough (and short enough) to send to the geocoder; the address field and the route use the same rule. */
export function isSearchable(q: string) {
  const n = [...q].length;
  return n <= SEARCH_MAX && n >= (CJK.test(q) ? SEARCH_MIN_CJK : SEARCH_MIN);
}

/** Coordinates keep 6 decimals (about 10 cm), as stored. */
export function roundCoord(x: number) {
  return Math.round(x * 1e6) / 1e6;
}

/**
 * "Use this spot": an address service only ever gets the spot rounded to this many decimals (about 110 m or
 * less: north to south about 110 m, narrower east to west), asked at street level; the lender adds the house number. Browser (lib/geocode/browser.ts) and server
 * (lib/geocode/providers/locationiq.ts, whatever the client sent) both round with roundSpot.
 */
export const SPOT_DECIMALS = 3;
export const roundSpot = (x: number) => Number(x.toFixed(SPOT_DECIMALS));

/** A public cell's centre: always on a 0.01 or 0.05 grid, so 2 decimals (parseCell; the area lookup rounds with it too). */
export const roundCellCoord = (x: number) => Math.round(x * 100) / 100;

/** v rounded to a multiple of step (6 decimals at most, never -0): the visitor's position, in the browser only. */
export const roundTo = (v: number, step: number) => Number((Math.round(v / step) * step).toFixed(6));
/** Near me and the home map's own centring on the visitor: about 11 km. */
export const NEAR_ME_STEP = 0.1;
/** The Nearest sort and Near you (about 1 km), so readings from the position watch don't reshuffle the cards. */
export const SORT_STEP = 0.01;
/** Near you: listings whose public area is within this many km of the visitor (DRAFT, owner 2026-11-03). */
export const NEAR_YOU_KM = 50;
/** Near you: at most this many cards (DRAFT, owner 2026-11-03). */
export const NEAR_YOU_MAX = 12;

/** A point from untrusted input (numbers only), rounded to 6 decimals; null when out of range. */
export function parseLatLng(lat: unknown, lng: unknown): LatLng | null {
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat: roundCoord(lat), lng: roundCoord(lng) };
}

/**
 * The meeting address trimmed, or null when it is too short, too long, or
 * holds a control character (a line break, a tab, NUL: Postgres refuses NUL),
 * a line or paragraph separator, or a bidi embedding, override or isolate
 * control (the same characters lib/geocode/text.ts removes from names).
 */
export function cleanAddress(value: unknown): string | null {
  if (typeof value !== "string" || /[\p{Cc}\u2028\u2029\u202a-\u202e\u2066-\u2069]/u.test(value)) return null;
  const s = value.trim();
  return s.length >= ADDRESS_MIN && s.length <= ADDRESS_MAX ? s : null;
}

function num(v: unknown) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

const STEPS: readonly CellStep[] = [0.01, 0.05];

/**
 * A public cell from what the database returned (numbers, or numeric strings),
 * or null when it isn't one: an unknown step, out of range, or not on the
 * step's grid.
 */
export function parseCell(lat: unknown, lng: unknown, step: unknown): Cell | null {
  const la = num(lat);
  const ln = num(lng);
  const st = num(step);
  const s = STEPS.find((x) => st !== null && Math.abs(st - x) < 1e-9);
  if (la === null || ln === null || !s) return null;
  if (la < -90 || la > 90 || ln < -180 || ln > 180) return null;
  const onGrid = (x: number) => Math.abs(Math.round(x / s) * s - x) < 1e-6;
  if (!onGrid(la) || !onGrid(ln)) return null;
  return { lat: roundCellCoord(la), lng: roundCellCoord(ln), step: s } as Cell;
}

// ---- Map area ("Search this area", ?bbox=w,s,e,n) ----------------------------
// The visible map area the list is narrowed to. It is rounded outward to a
// step that follows its size (half the power of ten below the span, at least
// 0.01 degree, per axis), so a page address never says more than about half
// of what was on screen. No box across the 180th meridian (west > east).

export type Bbox = { west: number; south: number; east: number; north: number };

function bboxStep(span: number) {
  return Math.max(0.01, span > 0 ? 10 ** Math.floor(Math.log10(span)) / 2 : 0.01);
}

/**
 * The box rounded outward (integer micro-degrees, so no float drift), or null
 * when it isn't a box. Rounding out can carry the span past a power of ten,
 * which asks for a coarser step: it is rounded again until it stops changing,
 * so a rounded box (from the page address, after a chip or a search) stays
 * the same box.
 */
export function snapBbox(b: Bbox): Bbox | null {
  let box = snapOnce(b);
  for (let i = 0; box && i < 4; i++) {
    const again = snapOnce(box);
    if (!again || (again.west === box.west && again.south === box.south && again.east === box.east && again.north === box.north)) break;
    box = again;
  }
  return box;
}

function snapOnce(b: Bbox): Bbox | null {
  const { west, south, east, north } = b;
  if (![west, south, east, north].every(Number.isFinite) || west > east || south > north) return null;
  const out = (lo: number, hi: number, limit: number) => {
    const step = Math.round(bboxStep(hi - lo) * 1e6);
    const a = Math.floor(Math.round(lo * 1e6) / step) * step;
    const z = Math.ceil(Math.round(hi * 1e6) / step) * step;
    // + 0: never -0 (it would print as "0" and read back as 0).
    return [Math.max(-limit, a / 1e6) + 0, Math.min(limit, z / 1e6) + 0];
  };
  const [w, e] = out(west, east, 180);
  const [s, n] = out(south, north, 90);
  return { west: w, south: s, east: e, north: n };
}

/** ?bbox=w,s,e,n from a page address, rounded as above; null when absent or not a box. */
export function parseBbox(value: string | null | undefined): Bbox | null {
  const parts = (value ?? "").split(",");
  if (parts.length !== 4 || parts.some((p) => p.trim() === "")) return null;
  const [west, south, east, north] = parts.map(Number);
  if (west < -180 || east > 180 || south < -90 || north > 90) return null;
  return snapBbox({ west, south, east, north });
}

/** The ?bbox value for a box (already rounded by snapBbox). */
export function formatBbox(b: Bbox) {
  return [b.west, b.south, b.east, b.north].map((v) => String(Number(v.toFixed(6)))).join(",");
}

/** Great-circle distance in km (the Nearest sort, in the browser, from a public cell). */
export function distanceKm(a: LatLng, b: LatLng) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Nearest first; entries without an area last. Ties, and those without one, keep the order given (newest first). */
export function byDistance<T extends { approx: LatLng | null }>(list: T[], from: LatLng): T[] {
  return list
    .map((c, i) => ({ c, i, d: c.approx ? distanceKm(from, c.approx) : Number.POSITIVE_INFINITY }))
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .map((x) => x.c);
}

/** The points within km of `from` (inclusive), nearest first, at most `max`; ties keep the order given (newest first). */
export function nearestWithin<T extends LatLng>(list: T[], from: LatLng, km = NEAR_YOU_KM, max = NEAR_YOU_MAX): T[] {
  if (!(max > 0)) return [];
  return list
    .map((p, i) => ({ p, i, d: distanceKm(from, p) }))
    .filter((x) => x.d <= km)
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .slice(0, max)
    .map((x) => x.p);
}

/**
 * A box centred on c that just holds p, measured the shorter way round, for a map camera (not rounded: never a
 * page address; snapBbox is for those). Latitudes are kept within 85 degrees, as the map draws them. Null when it
 * would cross the 180th meridian, or when c or p isn't a finite point.
 */
export function boxAround(c: LatLng, p: LatLng): Bbox | null {
  if (![c.lat, c.lng, p.lat, p.lng].every(Number.isFinite)) return null;
  let dLng = Math.abs(p.lng - c.lng);
  if (dLng > 180) dLng = 360 - dLng;
  const dLat = Math.abs(p.lat - c.lat);
  const b = { west: c.lng - dLng, east: c.lng + dLng, south: Math.max(-85, c.lat - dLat), north: Math.min(85, c.lat + dLat) };
  return b.west < -180 || b.east > 180 || b.south > b.north ? null : b;
}
