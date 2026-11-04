/**
 * Text from a geocoder (OpenStreetMap names can be edited by anyone, and area
 * names become the public items.city): one line, at most `max`, without
 * control characters and without the bidi embedding, override and isolate
 * controls (U+202A to U+202E, U+2066 to U+2069) that could make a name read
 * as something else.
 */
export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  const s = value
    .replace(/[\u202a-\u202e\u2066-\u2069]/g, "")
    .replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > max ? s.slice(0, max).trimEnd() : s;
}
