import "server-only";
import { GeocodeError } from "./errors";
import { fixture } from "./providers/fixture";
import { locationiq } from "./providers/locationiq";
import type { AddressResult, AreaParts, GeocodeProvider } from "./types";

// Geocoding, on our server only (the meeting address and its public area).
// One provider, chosen by GEOCODER_PROVIDER, with no default and no
// fallback: unset or unknown means geocoding is unavailable.
// - "locationiq": needs GEOCODER_API_KEY (server-only env, never NEXT_PUBLIC_).
// - "fixture": canned places for local runs only. Refused on any Vercel
//   deployment (VERCEL_ENV set: Preview shares the production database), on
//   first use (never at module load, so a build never fails on it).
// Logging and tracing: the LocationIQ key is in its request URLs (see
// providers/locationiq.ts). Nothing here logs; and if OpenTelemetry is ever
// wired up, Next's fetch spans record full URLs, so NEXT_OTEL_FETCH_DISABLED=1
// must be set wherever the key is (Vercel's env vars).
// Callers: app/api/geocode/route.ts (behind sign-in, an Origin check and the
// daily caps in ./quota.ts) and the listing actions (area labels).
// Nothing here logs (no console calls in lib/geocode or the route). Failures are
// GeocodeError (one fixed message; its reason tells a rate limit from the rest).
// Address searches are never cached.

export { failureOf, GeocodeError } from "./errors";
export { formatAreaLabel } from "./area-label";
export type { AddressResult, AreaParts } from "./types";

export type GeocoderMode = "locationiq" | "fixture";

/**
 * Whether the listing form's browser asks the public Nominatim itself (lib/geocode/browser.ts), read when
 * the page renders and passed down: on when GEOCODER_BROWSER is unset or "nominatim", off for "off" and
 * for anything else (a typo turns it off, not on). OSMF's usage policy asks that we can switch at their
 * request without a software update: change the variable and redeploy.
 */
export function browserGeocoding(): boolean {
  const v = process.env.GEOCODER_BROWSER;
  return v === undefined || v === "" || v === "nominatim";
}

/** The provider in use, or null when geocoding isn't set up here (also the fixture on Vercel). */
export function geocoderMode(): GeocoderMode | null {
  const mode = process.env.GEOCODER_PROVIDER;
  if (mode === "locationiq") return process.env.GEOCODER_API_KEY ? mode : null;
  if (mode === "fixture") return process.env.VERCEL_ENV ? null : mode;
  return null;
}

function provider(): GeocodeProvider {
  const mode = geocoderMode();
  if (mode === "locationiq") return locationiq(process.env.GEOCODER_API_KEY ?? "");
  if (mode === "fixture") return fixture;
  throw new GeocodeError();
}

/** Addresses matching the words, at most 5, worldwide. [] when nothing matches. `signal`: the caller's request was cancelled. */
export function search(q: string, signal?: AbortSignal): Promise<AddressResult[]> {
  return provider().search(q, signal);
}

/** The address at a point ([] when none), or the named areas around it (null when none). */
export function reverse(lat: number, lng: number, level: "address", signal?: AbortSignal): Promise<AddressResult[]>;
export function reverse(lat: number, lng: number, level: "area", signal?: AbortSignal): Promise<AreaParts | null>;
export function reverse(lat: number, lng: number, level: "address" | "area", signal?: AbortSignal): Promise<AddressResult[] | AreaParts | null> {
  const p = provider();
  return level === "address" ? p.reverseAddress(lat, lng, signal) : p.reverseArea(lat, lng, signal);
}
