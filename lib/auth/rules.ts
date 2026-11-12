import { msg } from "@/i18n/msg";

// Field rules for sign-in and sign-up, shared by the server actions
// (lib/auth/actions.ts, which stay the authority) and the stepped forms'
// per-step checks in the browser. Neither "use client" nor "use server": a
// "use client" module would hand the actions a client reference instead of
// these values. Every message is a msg() key the form shows with t(...).

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MIN = 8;
export const DISPLAY_NAME_MAX = 60;
export const CITY_MAX = 80;

export const BAD_EMAIL = msg("Please enter a valid email address.");
export const SHORT_PASSWORD = msg("Your password needs at least 8 characters.");
/** Sign-in, in the browser only: an empty password would otherwise come back as "isn't right" (41.2). */
const NO_PASSWORD = msg("Please enter your password.");
const BAD_DISPLAY_NAME = msg("Please add a display name (up to 60 characters).");
const LONG_CITY = msg("Please keep this under 80 characters.");
const NOT_ADULT = msg("You need to be 18 or older to join.");
const NO_TERMS = msg("Please agree to the Terms of use and Privacy policy to continue.");
/** A send that never got an answer (offline, a server error): the generic error, kept on the last step. */
export const SEND_FAILED = msg("Something went wrong. Please try again.");

/** Each check takes the raw field value (trimmed here where the action trims) and returns a msg() key or undefined. */
export const checkEmail = (v: string) => (EMAIL_RE.test(v.trim()) ? undefined : BAD_EMAIL);
export const checkPassword = (v: string) => (v ? undefined : NO_PASSWORD);
export const checkNewPassword = (v: string) => (v.length < PASSWORD_MIN ? SHORT_PASSWORD : undefined);
export const checkDisplayName = (v: string) => {
  const s = v.trim();
  return !s || s.length > DISPLAY_NAME_MAX ? BAD_DISPLAY_NAME : undefined;
};
export const checkCity = (v: string) => (v.trim().length > CITY_MAX ? LONG_CITY : undefined);
export const checkAdult = (on: boolean) => (on ? undefined : NOT_ADULT);
export const checkTerms = (on: boolean) => (on ? undefined : NO_TERMS);

/** Sign-up's field errors keyed by input name, as signUp returns them. */
export function signUpFieldErrors(v: {
  display_name: string;
  city: string;
  email: string;
  password: string;
  adult: boolean;
  terms: boolean;
}): Record<string, string> {
  const all: Record<string, string | undefined> = {
    display_name: checkDisplayName(v.display_name),
    city: checkCity(v.city),
    email: checkEmail(v.email),
    password: checkNewPassword(v.password),
    adult: checkAdult(v.adult),
    terms: checkTerms(v.terms),
  };
  return Object.fromEntries(Object.entries(all).filter((e): e is [string, string] => !!e[1]));
}
