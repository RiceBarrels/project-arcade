import { isUuid } from "@/lib/domain";
import { cleanAddress, isSearchable, parseLatLng, type LatLng } from "@/lib/location";
import { cleanText } from "./text";

// The body of POST /api/geocode (app/api/geocode/route.ts), checked before
// anything else uses it. Plain code with no secrets, kept apart from the
// provider code so it can be checked on its own.

export type GeocodeRequest =
  | { kind: "search"; q: string }
  | { kind: "reverse"; point: LatLng }
  /** The fine and wide public cells for a point, for the form's preview (no provider call); `item`: the listing being edited. */
  | { kind: "cell"; address: string; point: LatLng; item?: string };

/** Longer bodies are refused (the largest real one is about 300 bytes). */
export const MAX_BODY = 2048;

/**
 * The body as text, read until MAX_BODY bytes and no further (a missing or
 * wrong Content-Length doesn't matter); null when it is longer or isn't UTF-8.
 */
export async function readBody(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let at = 0;
    for (const c of chunks) {
      bytes.set(c, at);
      at += c.byteLength;
    }
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

export function parseGeocodeRequest(text: string): GeocodeRequest | null {
  if (text.length > MAX_BODY) return null;
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const b = body as Record<string, unknown>;
  if (b.kind === "search") {
    if (typeof b.q !== "string" || b.q.length > MAX_BODY) return null;
    const q = cleanText(b.q, MAX_BODY);
    return isSearchable(q) ? { kind: "search", q } : null;
  }
  const point = parseLatLng(b.lat, b.lng);
  if (!point) return null;
  if (b.kind === "reverse") return { kind: "reverse", point };
  if (b.kind === "cell") {
    const address = cleanAddress(b.address);
    // An item id, when sent, must be one (the database then only reads the caller's own rows for it).
    if (b.item !== undefined && (typeof b.item !== "string" || !isUuid(b.item))) return null;
    if (!address) return null;
    return typeof b.item === "string" ? { kind: "cell", address, point, item: b.item } : { kind: "cell", address, point };
  }
  return null;
}
