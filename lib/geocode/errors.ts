/** Why geocoding failed: the provider's own rate limit (or ours in front of it), or anything else. */
export type GeocodeFailure = "rate_limited" | "unavailable";

/**
 * Every geocoding failure (no provider configured, a timeout, a 429 or 5xx,
 * a reply that can't be read). One fixed message, no cause and nothing from
 * the request: the provider's key travels in its query string, so a request
 * URL or an underlying error must never be carried, logged or rethrown.
 * `reason` only tells a rate limit apart from the rest (the form says
 * "That's a lot of lookups" instead of "isn't working right now").
 */
export class GeocodeError extends Error {
  readonly reason: GeocodeFailure;
  constructor(reason: GeocodeFailure = "unavailable") {
    super("Geocoding is unavailable");
    this.name = "GeocodeError";
    this.reason = reason;
  }
}

/** What a failure answers: rate_limited for a GeocodeError that says so, unavailable for anything else. */
export function failureOf(e: unknown): GeocodeFailure {
  return e instanceof GeocodeError ? e.reason : "unavailable";
}
