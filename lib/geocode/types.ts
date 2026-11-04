// Geocoding types, shared with the browser (types only; the code is server only, ./index.ts).
import type { Cell } from "@/lib/location";

/** An address found by the geocoder: its display label and point (6 decimals). */
export type AddressResult = { label: string; lat: number; lng: number };

/** The named areas around a point (a reverse lookup at area level). Never a street, number or postcode. */
export type AreaParts = {
  neighbourhood?: string;
  suburb?: string;
  district?: string;
  city?: string;
  town?: string;
  village?: string;
  county?: string;
  state?: string;
  country?: string;
};

export type GeocodeErrorCode = "signed_out" | "rate_limited" | "unavailable" | "invalid" | "no_match";

/** What POST /api/geocode answers (app/api/geocode/route.ts). Any reply that isn't this JSON means "unavailable". */
export type GeocodeResponse =
  | { ok: true; results: AddressResult[] }
  | { ok: true; cell: Cell; wideCell: Cell }
  | { ok: false; error: GeocodeErrorCode };

/** One geocoding service (providers/). `signal`: the visitor's request went away (a newer search): stop waiting and calling. */
export interface GeocodeProvider {
  search(q: string, signal?: AbortSignal): Promise<AddressResult[]>;
  reverseAddress(lat: number, lng: number, signal?: AbortSignal): Promise<AddressResult[]>;
  reverseArea(lat: number, lng: number, signal?: AbortSignal): Promise<AreaParts | null>;
}
