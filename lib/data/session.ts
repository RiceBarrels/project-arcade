import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { DEFAULT_LOCALE, localeOfPath, localePath } from "@/i18n/config";
import type { Profile } from "@/lib/domain";
import { createClient } from "@/lib/supabase/server";

// Data Access Layer for the signed-in user. Everything that depends on "who is
// asking" goes through here. These read cookies (runtime data), so callers must
// sit inside a <Suspense> boundary, a Server Action or a Route Handler.

export interface CurrentUser {
  id: string;
  display_name: string;
  city: string | null;
  bio: string | null;
  over_18_confirmed: boolean;
  created_at: string;
}

/**
 * Who is asking, as far as can be told now: the verified user (getClaims checks
 * the JWT signature) plus their own profile row, or null when signed out; and
 * `transient` when Auth couldn't be reached (a network failure, a 5xx or a 52x:
 * isAuthRetryableFetchError), so null then means "unknown", not "signed out".
 * Never returns the email address. Deduplicated per request with React cache().
 *
 * Request time only (connection()): Supabase checks the session's expiry
 * against the clock (Date.now() inside auth-js), and Cache Components refuses
 * a clock read while prerendering, also in the cookie-aware prefetch shell that
 * partialPrefetching renders. So everything that depends on who is signed in
 * streams in at request time, and later clock reads in the data layer
 * (getMyQueue, loanBlock) are request time too.
 */
const getSessionState = cache(async (): Promise<{ user: CurrentUser | null; transient: boolean }> => {
  await connection();
  const supabase = await createClient();
  const { data, error: authError } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (typeof sub !== "string") return { user: null, transient: isAuthRetryableFetchError(authError) };
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, display_name, city, bio, over_18_confirmed, created_at")
    .eq("id", sub)
    .maybeSingle<Pick<Profile, "id" | "display_name" | "city" | "bio" | "over_18_confirmed" | "created_at">>();
  // A failed read is an outage, not "signed out": surface it (error boundary)
  // instead of sending a signed-in user to /login, which the proxy would
  // bounce straight back (redirect loop).
  if (error) throw error;
  // Signed in per the verified JWT, but no profile row (the sign-up trigger
  // should always create one). Still signed in; show a neutral name.
  if (!profile) {
    return {
      user: { id: sub, display_name: "Member", city: null, bio: null, over_18_confirmed: false, created_at: new Date(0).toISOString() },
      transient: false,
    };
  }
  return { user: profile, transient: false };
});

/**
 * The signed-in user, or null: signed out, or Auth unreachable for now (the
 * many parts that just show the signed-out view then, and actions that answer
 * as for a signed-out visitor). A failed profile read throws.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => (await getSessionState()).user);

/**
 * For parts that should show nothing rather than guess (the header's user slot
 * and the last-seen owner, "Sign up" in the footer, the item page's request box
 * and phone bar): the user, null when signed out, or undefined when it can't be
 * told now (Auth unreachable, or the read failed).
 */
export async function getCurrentUserOrUnknown(): Promise<CurrentUser | null | undefined> {
  try {
    const { user, transient } = await getSessionState();
    return transient ? undefined : user;
  } catch {
    return undefined;
  }
}

/** Thrown by requireUser while Auth can't be reached: the error page ("couldn't load"), not the sign-in page. */
export class AuthUnavailableError extends Error {
  constructor() {
    super("Auth unavailable");
    this.name = "AuthUnavailableError";
  }
}

/**
 * The verified user's id only (getClaims, no profile read): null when signed
 * out, undefined while Auth can't be reached. For calls made many times a
 * minute (the API routes): they answer 503 for undefined, not 401, because the
 * chat and badge hooks stop for good on a 401 and keep trying on a 5xx.
 */
export const getCurrentUserId = cache(async (): Promise<string | null | undefined> => {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  if (typeof sub === "string") return sub;
  return isAuthRetryableFetchError(error) ? undefined : null;
});

/**
 * For private pages and actions: the user, or a redirect to /login with a
 * return path (the login page uses the language nextPath starts with), or
 * AuthUnavailableError while Auth can't be reached.
 */
export async function requireUser(nextPath: string): Promise<CurrentUser> {
  const { user, transient } = await getSessionState();
  // Auth unreachable: the member may well be signed in, so never send them to sign in (nor clear anything).
  if (!user && transient) throw new AuthUnavailableError();
  if (!user) {
    const locale = localeOfPath(nextPath) ?? DEFAULT_LOCALE;
    redirect(localePath(`/login?next=${encodeURIComponent(nextPath)}`, locale));
  }
  return user;
}
