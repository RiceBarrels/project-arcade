import "server-only";
import { roundCellCoord, roundCoord, roundSpot, SEARCH_MAX } from "@/lib/location";
import { GeocodeError } from "../errors";
import { isRow, osmAddresses, osmArea, osmStreetAddress } from "../osm";
import { createPacer } from "../pacing";
import type { GeocodeProvider } from "../types";

// LocationIQ (the free plan: 5,000 requests a day, 2 a second and 60 a
// minute, for the whole site through our one key), https://docs.locationiq.com.
// Every call below is one request on that plan.
// - Search: autocomplete (made for typing; api.locationiq.com picks the
//   nearest data centre), at most 5 results, duplicates dropped, worldwide
//   (decision 5: no country filter or bias).
// - Reverse at address level ("Use this spot", our fallback for the browser's
//   Nominatim): the same rule as there. The spot is rounded here to 3 decimals
//   (about 110 m, roundSpot), whatever the client sent, and asked at street
//   level (zoom 17); the lender adds the house number. LocationIQ has no
//   layer=address (its reverse docs list no such parameter), so the answer can
//   be a shop, an office or a tenant: with normalizeaddress=1 its own name is
//   `address.name` (checked against a real answer, 2026-11-03), and the label
//   never starts with it (../osm.ts osmStreetAddress). Only that name and no
//   number or road: [] (no match; the lender types the address), not an outage.
// - Reverse at area level is only ever asked for a public cell's centre
//   (label.ts); it is rounded here to 2 decimals as well, whatever it is sent.
//   At area level: street level (zoom 16), whose address lists the
//   neighbourhood, suburb and city around it; only those area fields are read,
//   never the road, number or postcode.
// - Everything in English (accept-language=en, the provider's default, said
//   explicitly): area labels are never translated, and an address reads the
//   same whichever way it was found.
// - Nothing found is a 404 "Unable to geocode": no results. A 429 (the
//   second, minute or day limit) is GeocodeError("rate_limited"); anything
//   else (401 invalid key, 403, 5xx, a timeout, a reply that can't be read, a
//   404 that isn't "Unable to geocode", any other error string or object, an
//   answer with nothing usable in it) is GeocodeError("unavailable").
//   Never retried.
// - Calls from this server instance are at least 500 ms apart and at most 60
//   a minute (../pacing.ts); one that would wait over 1.5 s is refused as
//   rate_limited without being sent.
// - `signal` (the visitor's request, from the route): when it aborts (newer
//   typing cancels an older search) the wait for a turn and the fetch stop,
//   and nothing more is sent. GeocodeError, as for any other failure.
// The key goes in the query string (LocationIQ's only way), so the URL lives
// in this function alone: nothing here logs, returns or rethrows it, and
// every failure becomes the one fixed GeocodeError. Only our own headers are
// sent: nothing from the visitor's request (cookies, IP) is passed on.
// TRACING: Next instruments fetch, and with OpenTelemetry wired up its span
// records the full URL, key included. Keep NEXT_OTEL_FETCH_DISABLED=1 set
// wherever GEOCODER_API_KEY is, and never add a tracer, log drain or error
// reporter that captures outgoing request URLs from this module.

const AUTOCOMPLETE = "https://api.locationiq.com/v1/autocomplete";
const REVERSE = "https://us1.locationiq.com/v1/reverse";
const TIMEOUT_MS = 4000;
const MAX_RESULTS = 5;

const pacer = createPacer({ spacingMs: 500, perMinute: 60, maxWaitMs: 1500 });

/** The provider's "nothing here" (a 404, or Nominatim's 200 with an error), told apart from other errors. */
const NOTHING = /unable to geocode/i;

export function locationiq(apiKey: string): GeocodeProvider {
  /** The parsed JSON reply, or null when nothing was found there. */
  async function get(endpoint: string, params: Record<string, string>, signal?: AbortSignal): Promise<unknown> {
    if (signal?.aborted) throw new GeocodeError();
    const wait = pacer.take();
    if (wait === null) throw new GeocodeError("rate_limited");
    if (wait > 0) await pause(wait, signal);
    let status: number;
    let data: unknown;
    try {
      const url = new URL(endpoint);
      for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
      url.searchParams.set("accept-language", "en");
      url.searchParams.set("key", apiKey);
      const res = await fetch(url, {
        cache: "no-store",
        redirect: "error",
        headers: { Accept: "application/json" },
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS),
      });
      status = res.status;
      if (status === 429 || (status !== 404 && !res.ok)) {
        await res.body?.cancel().catch(() => {});
        data = undefined;
      } else {
        data = await res.json();
      }
    } catch {
      throw new GeocodeError();
    }
    if (status === 429) throw new GeocodeError("rate_limited");
    // Only "Unable to geocode" is nothing found; any other error (a string or an object) is an outage.
    const error = isRow(data) && "error" in data ? data.error : undefined;
    if (status === 404 || error !== undefined) {
      if (typeof error === "string" && NOTHING.test(error)) return null;
      throw new GeocodeError();
    }
    if (status !== 200) throw new GeocodeError();
    return data;
  }

  const point = (lat: number, lng: number) => ({ lat: String(roundCoord(lat)), lon: String(roundCoord(lng)), format: "json" });

  return {
    async search(q, signal) {
      const data = await get(AUTOCOMPLETE, { q: [...q].slice(0, SEARCH_MAX).join(""), limit: String(MAX_RESULTS), dedupe: "1" }, signal);
      if (data === null) return [];
      if (!Array.isArray(data)) throw new GeocodeError();
      const found = osmAddresses(data, MAX_RESULTS);
      // Places that are all unusable aren't "nothing found".
      if (!found.length && data.length) throw new GeocodeError();
      return found;
    },
    async reverseAddress(lat, lng, signal) {
      // Never a point finer than about 110 m, even if the caller sent one.
      const spot = { lat: String(roundSpot(lat)), lon: String(roundSpot(lng)), format: "json" };
      const data = await get(REVERSE, { ...spot, zoom: "17", addressdetails: "1", normalizeaddress: "1" }, signal);
      if (data === null) return [];
      if (!isRow(data)) throw new GeocodeError();
      const found = osmStreetAddress(data);
      if (found.ok) return [found.value];
      if (found.why === "no_address") return [];
      throw new GeocodeError();
    },
    async reverseArea(lat, lng, signal) {
      // A cell's centre: 2 decimals, even if the caller sent a finer point.
      const data = await get(REVERSE, { ...point(roundCellCoord(lat), roundCellCoord(lng)), zoom: "16", addressdetails: "1" }, signal);
      if (data === null) return null;
      if (!isRow(data)) throw new GeocodeError();
      return isRow(data.address) ? osmArea(data.address) : null;
    },
  };
}

/** Waits `ms`, or less when `signal` aborts first (then GeocodeError: nothing is sent). */
function pause(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new GeocodeError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", stop);
      resolve();
    }, ms);
    signal?.addEventListener("abort", stop, { once: true });
  });
}
