import { cleanText } from "./text";
import type { AreaParts } from "./types";

/** An area label is at most this long (items.city, supabase/01). */
export const AREA_LABEL_MAX = 80;

/**
 * The public area label for a cell, from a reverse lookup of its centre:
 * "{neighbourhood|suburb|district}, {city|town|village|county}", without
 * repeats, else the state, else the country. Never a street, number or
 * postcode (those fields are never read), never translated (docs/i18n.md).
 * `rural`: no neighbourhood, suburb, district, city, town or village was
 * found, so the listing shows the wider area instead. Null when nothing at
 * all was found.
 */
export function formatAreaLabel(parts: AreaParts): { label: string; rural: boolean } | null {
  const pick = (...keys: (keyof AreaParts)[]) => keys.map((k) => cleanText(parts[k], AREA_LABEL_MAX)).find(Boolean) ?? "";
  const local = pick("neighbourhood", "suburb", "district");
  const place = pick("city", "town", "village", "county");
  const rural = !local && !pick("city", "town", "village");
  const named = [local, place].filter(Boolean);
  const unique = named.filter((n, i) => named.findIndex((m) => m.toLowerCase() === n.toLowerCase()) === i);
  const words = unique.length ? unique : [pick("state") || pick("country")].filter(Boolean);
  if (!words.length) return null;
  return { label: cleanText(words.join(", "), AREA_LABEL_MAX), rural };
}
