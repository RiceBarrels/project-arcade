import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { supabaseEnv } from "./env";

/**
 * Refreshes the auth session for this request (getClaims verifies the JWT and
 * refreshes it when needed) and returns:
 * - `response`: a pass-through response carrying any refreshed auth cookies and
 *   the no-store cache headers @supabase/ssr asks for,
 * - `userId`: the verified user id, or null,
 * - `transient`: Auth couldn't be reached (a network failure, a 5xx or a 52x),
 *   so a null userId means "unknown", not "signed out"; the auth cookies are
 *   then passed on and sent back untouched (no refresh, no removal),
 * - `supabase`: the request-scoped client (for cheap existence checks),
 * - `finalize(res)`: copies those cookies/headers onto a different response
 *   (redirect or rewrite), so a refresh is never lost.
 */
export async function updateSession(request: NextRequest, extraRequestHeaders: Record<string, string> = {}) {
  const { url, key } = supabaseEnv();
  // Pass the request on with any extra headers for the app (e.g. x-pa-locale).
  // Headers are copied each time so refreshed cookies set below are included.
  const next = () => {
    const headers = new Headers(request.headers);
    for (const [h, v] of Object.entries(extraRequestHeaders)) headers.set(h, v);
    return NextResponse.next({ request: { headers } });
  };
  let response = next();
  let cacheHeaders: Record<string, string> = {};
  const original = request.cookies.getAll();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = next();
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        cacheHeaders = { ...cacheHeaders, ...headers };
        for (const [h, v] of Object.entries(headers)) response.headers.set(h, v);
      },
    },
  });

  // Do not put code between createServerClient and getClaims: the refresh
  // must happen before anything reads the session.
  const { data, error } = await supabase.auth.getClaims();
  const userId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;
  const transient = userId === null && isAuthRetryableFetchError(error);
  if (transient) {
    // Undo anything written on the way: the request goes on with the cookies it came with, and the
    // response sets none, so a member's session survives an outage.
    for (const c of request.cookies.getAll()) request.cookies.delete(c.name);
    for (const c of original) request.cookies.set(c.name, c.value);
    response = next();
    cacheHeaders = {};
  }

  function finalize<T extends NextResponse>(res: T): T {
    for (const c of response.cookies.getAll()) res.cookies.set(c);
    for (const [h, v] of Object.entries(cacheHeaders)) res.headers.set(h, v);
    return res;
  }

  return { response: () => response, userId, transient, supabase, finalize };
}
