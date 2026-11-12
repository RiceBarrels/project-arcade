// The Supabase session cookie as this browser holds it (@supabase/ssr keeps it
// readable by scripts: sb-<ref>-auth-token, split into .0, .1, ... when long,
// with a "base64-" prefix). Browser only. Nothing here verifies anything: it
// only decides what this device may do for itself (ask for unread counts, show
// its own last-seen copy). Every server read checks the session itself.

/** One cookie name per session: sb-<ref>-auth-token, or one chunk of it (.0, .1, ...). Not the PKCE code verifier. */
const SESSION_COOKIE = /^(sb-[^=]+-auth-token)(?:\.(\d+))?$/;

function cookiePairs(): [string, string][] {
  if (typeof document === "undefined" || !document.cookie) return [];
  return document.cookie.split("; ").map((c) => {
    const i = c.indexOf("=");
    return i < 0 ? [c, ""] : [c.slice(0, i), c.slice(i + 1)];
  });
}

/**
 * The session cookies the browser holds, as "name=value; ..." (a change in it means the session changed),
 * or "" when there is none. The session itself and its chunks only: not the PKCE code verifier, which
 * a sign-in in progress sets while nobody is signed in yet.
 */
export function sessionCookies(): string {
  return cookiePairs()
    .filter(([name]) => SESSION_COOKIE.test(name))
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}

/** base64url (or base64) to text, UTF-8. */
function fromBase64(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** A cookie value as the `cookie` package parses it (URL-decoded when it can be). */
function decoded(v: string) {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

/**
 * The session's JSON, read the way @supabase/ssr's browser client reads it: the whole cookie if there is
 * one, else the chunks .0, .1, ... up to the first missing one, joined; then without the base64- prefix,
 * decoded.
 */
function sessionJson(): string | null {
  const byName = new Map<string, Map<number, string>>();
  for (const [name, value] of cookiePairs()) {
    const m = SESSION_COOKIE.exec(name);
    if (!m) continue;
    const chunks = byName.get(m[1]) ?? new Map<number, string>();
    chunks.set(m[2] === undefined ? -1 : Number(m[2]), decoded(value));
    byName.set(m[1], chunks);
  }
  // One project per site; if a stale second one is there, the first in cookie order wins.
  const chunks = byName.values().next().value;
  if (!chunks) return null;
  let raw = chunks.get(-1);
  if (raw === undefined) {
    const parts: string[] = [];
    for (let i = 0; chunks.has(i); i++) parts.push(chunks.get(i)!);
    if (!parts.length) return null;
    raw = parts.join("");
  }
  return raw.startsWith("base64-") ? fromBase64(raw.slice("base64-".length)) : raw;
}

/**
 * The signed-in member's id per the session cookie (the access token's `sub`), or null: no cookie,
 * or one this code can't read. Not verified; see the top of this file.
 */
export function sessionUserId(): string | null {
  try {
    const json = sessionJson();
    if (!json) return null;
    const session = JSON.parse(json) as { access_token?: unknown } | null;
    const token = typeof session?.access_token === "string" ? session.access_token : null;
    const payload = token?.split(".")[1];
    if (!payload) return null;
    const sub = (JSON.parse(fromBase64(payload)) as { sub?: unknown }).sub;
    return typeof sub === "string" && sub ? sub : null;
  } catch {
    return null;
  }
}
