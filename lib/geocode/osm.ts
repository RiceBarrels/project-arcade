import { ADDRESS_MAX, ADDRESS_MIN, parseLatLng } from "@/lib/location";
import { cleanText } from "./text";
import type { AddressResult, AreaParts } from "./types";

// Reading OpenStreetMap geocoder replies (Nominatim's JSON, which LocationIQ
// also sends): addresses from display_name, lat and lon, and the named areas
// from an address object. Plain code with no secrets, used on our server
// (providers/locationiq.ts) and in the browser (./browser.ts). Everything a
// geocoder sends is untrusted text: cleaned, capped, and dropped when it
// doesn't fit.

export type OsmRow = Record<string, unknown>;

export const isRow = (v: unknown): v is OsmRow => !!v && typeof v === "object" && !Array.isArray(v);

/** How much of a reply's text is read before a label is cut from it. */
const RAW_MAX = 1000;
/**
 * osmStreetAddress only: OSM address keys that name an area or a settlement, so a name equal to one of them is
 * part of the address and stays. Not isolated_dwelling (a single farm or house: its name is a place's own name).
 * osmArea reads its own keys, not these.
 */
const AREA_KEYS = [
  "neighbourhood", "quarter", "suburb", "borough", "city_district", "district", "city", "town", "village", "hamlet",
  "locality", "municipality", "county", "region", "state", "island", "country",
];

/** A coordinate as these services send it: a decimal string (or a number). */
function coord(v: unknown) {
  if (typeof v === "number") return v;
  return typeof v === "string" && /^\s*-?\d{1,3}(\.\d+)?\s*$/.test(v) ? Number(v) : NaN;
}

/** The usable addresses among the rows: a label of 3 to 200 characters and a point, without repeats, at most `max`. */
export function osmAddresses(rows: unknown[], max: number): AddressResult[] {
  const out: AddressResult[] = [];
  for (const r of rows) {
    if (!isRow(r)) continue;
    const label = cleanText(r.display_name, ADDRESS_MAX);
    const at = parseLatLng(coord(r.lat), coord(r.lon));
    if (!at || label.length < ADDRESS_MIN) continue;
    if (out.some((o) => o.label.toLowerCase() === label.toLowerCase())) continue;
    out.push({ label, ...at });
    if (out.length === max) break;
  }
  return out;
}

/** What osmStreetAddress makes of one reverse answer. */
export type StreetAddress =
  | { ok: true; value: AddressResult }
  /** A place's own name, with no house number or road after it: no street address here (no match, not an outage). */
  | { ok: false; why: "no_address" }
  /** Not a usable answer (no point, no text): an outage. */
  | { ok: false; why: "unusable" };

const NO_ADDRESS: StreetAddress = { ok: false, why: "no_address" };
const UNUSABLE: StreetAddress = { ok: false, why: "unusable" };

/**
 * "Use this spot": the street address in one reverse answer (lat, lon, display_name and the address object,
 * addressdetails=1), from Nominatim (jsonv2) or LocationIQ. The label never starts with a place's own name (a
 * shop, an office, a building, a tenant):
 * - a leading own name is dropped whole, even one with commas in it ("Smith, Jones & Co, ..."); that name is
 *   any of LocationIQ's `address.name` (normalizeaddress=1), `address.house_name`, jsonv2's top-level `name`,
 *   or the address entry under the place's own key (jsonv2 `addresstype` or `category`, json `class`:
 *   `address.building`, `address.office`, ...). A name that is the road, the number or an area of the
 *   address (a hamlet, a town) stays;
 * - then the label starts at the house number or the road, when it has either (a unit or a building before
 *   them goes too).
 * When something was dropped and no house number or road is left: no_address (the lender types the address).
 * With nothing dropped the answer is kept as it is (a road-less hamlet, say).
 */
export function osmStreetAddress(r: OsmRow): StreetAddress {
  const at = parseLatLng(coord(r.lat), coord(r.lon));
  // Capped only after the name is dropped, so a long name can't push the address out.
  const full = cleanText(r.display_name, RAW_MAX);
  if (!at || !full) return UNUSABLE;
  const a = isRow(r.address) ? r.address : {};
  const road = cleanText(a.road, RAW_MAX);
  const number = cleanText(a.house_number, RAW_MAX);
  const areas = new Set(AREA_KEYS.map((k) => cleanText(a[k], RAW_MAX)).filter(Boolean));
  const ownKeys = [r.addresstype, r.category, r.class].filter((k): k is string => typeof k === "string");
  const names = [a.name, a.house_name, r.name, ...ownKeys.map((k) => a[k])]
    .map((v) => cleanText(v, RAW_MAX))
    .filter((n) => n && n !== road && n !== number && !areas.has(n))
    // The longest first: "Smith, Jones & Co" before a shorter name it starts with.
    .sort((x, y) => y.length - x.length);
  let rest = full;
  let dropped = false;
  const own = names.find((n) => rest.startsWith(n) && (rest.length === n.length || rest[n.length] === ","));
  if (own) {
    rest = rest.slice(own.length).replace(/^\s*,\s*/, "");
    dropped = true;
  }
  let parts = rest.split(",").map((s) => s.trim()).filter(Boolean);
  const from = parts.findIndex((s) => (!!number && s === number) || (!!road && s === road));
  if (from > 0) {
    parts = parts.slice(from);
    dropped = true;
  }
  if (dropped && from < 0) return NO_ADDRESS;
  const label = cleanText(parts.join(", "), ADDRESS_MAX);
  if (label.length >= ADDRESS_MIN) return { ok: true, value: { label, ...at } };
  return dropped ? NO_ADDRESS : UNUSABLE;
}

/** The named areas in an address object (OSM's keys; the less common ones fill in for the main ones). Never the road, number or postcode. */
export function osmArea(a: OsmRow): AreaParts {
  const s = (...keys: string[]) => keys.map((k) => cleanText(a[k], 80)).find(Boolean) || undefined;
  return {
    neighbourhood: s("neighbourhood", "quarter"),
    suburb: s("suburb", "borough"),
    district: s("city_district", "district"),
    city: s("city"),
    town: s("town", "municipality"),
    village: s("village", "hamlet"),
    county: s("county"),
    state: s("state", "region"),
    country: s("country"),
  };
}
