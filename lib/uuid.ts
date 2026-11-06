/**
 * A random RFC 4122 version 4 UUID (lowercase hex), for ids made in the
 * browser: a new listing's id, a photo's file name, a message's client id.
 * crypto.randomUUID exists only in secure contexts (https, localhost) and in
 * Safari from 15.4; elsewhere it isn't a function. crypto.getRandomValues
 * works in every context, so it builds the same shape when randomUUID is
 * missing (the server checks it with isUuid, lib/domain.ts).
 */
export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40; // version 4
  b[8] = (b[8] & 0x3f) | 0x80; // variant 10xx (RFC 4122)
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
