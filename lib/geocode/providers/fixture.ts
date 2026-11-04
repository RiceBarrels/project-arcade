import "server-only";
import { parseCell, type Cell, type LatLng } from "@/lib/location";
import { GeocodeError } from "../errors";
import type { AddressResult, AreaParts, GeocodeProvider } from "../types";

// Test provider (GEOCODER_PROVIDER=fixture): a few public places, no network,
// no key. It is chosen only off Vercel (lib/geocode/index.ts refuses it on
// any deployment, on first use). Searching:
// - every word of the search found in a label: that place (at most 5);
// - "unavailable" anywhere in the search: the geocoder is down (GeocodeError);
// - anything else: no match.
// Reverse: the nearest place within 50 km; farther out, no address and a
// rural area ("Fixtureland", so the wide-area path can be tried).
// The points have 6 decimals, like real results: a point exactly on the
// 0.01 grid would be its own public cell (supabase/23), so none is.

type Place = AddressResult & { area: AreaParts };

const PLACES: Place[] = [
  { label: "Toronto Reference Library, 789 Yonge Street, Toronto, ON M4W 2G8, Canada", lat: 43.671929, lng: -79.386748,
    area: { suburb: "Yorkville", city: "Toronto", state: "Ontario", country: "Canada" } },
  { label: "High Park, 1873 Bloor Street West, Toronto, ON M6R 2Z3, Canada", lat: 43.646548, lng: -79.46369,
    area: { suburb: "High Park North", city: "Toronto", state: "Ontario", country: "Canada" } },
  { label: "Jardin du Luxembourg, Rue de Médicis, 75006 Paris, France", lat: 48.846222, lng: 2.33716,
    area: { suburb: "6th Arrondissement", city: "Paris", state: "Ile-de-France", country: "France" } },
  { label: "Tahrir Square, Qasr El Nil, Cairo, Egypt", lat: 30.04442, lng: 31.235712,
    area: { district: "Qasr El Nil", city: "Cairo", state: "Cairo Governorate", country: "Egypt" } },
  { label: "Shibuya Station, Shibuya, Tokyo 150-0002, Japan", lat: 35.658034, lng: 139.701636,
    area: { suburb: "Shibuya", city: "Tokyo", country: "Japan" } },
  { label: "Lanark County Road 12, Lanark Highlands, ON, Canada", lat: 45.051234, lng: -76.348765,
    area: { county: "Lanark County", state: "Ontario", country: "Canada" } },
];

const NEAR_KM = 50;
const FAR_AREA: AreaParts = { country: "Fixtureland" };

function km(a: LatLng, b: LatLng) {
  const rad = Math.PI / 180;
  const x = (b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.hypot(x, y) * 6371;
}

function nearest(lat: number, lng: number) {
  const p = { lat, lng };
  const best = PLACES.reduce((a, b) => (km(p, a) <= km(p, b) ? a : b));
  return km(p, best) <= NEAR_KM ? best : null;
}

const result = ({ label, lat, lng }: Place): AddressResult => ({ label, lat, lng });

export const fixture: GeocodeProvider = {
  async search(q) {
    const words = q.toLowerCase().split(" ").filter(Boolean);
    if (words.includes("unavailable")) throw new GeocodeError();
    return PLACES.filter((p) => words.every((w) => p.label.toLowerCase().includes(w))).slice(0, 5).map(result);
  },
  async reverseAddress(lat, lng) {
    const p = nearest(lat, lng);
    return p ? [result(p)] : [];
  },
  async reverseArea(lat, lng) {
    return nearest(lat, lng)?.area ?? FAR_AREA;
  },
};

/**
 * Stand-in for supabase/23's item_location_cell in fixture mode, so local
 * runs need no database function: the same grid with no secret offset. Test
 * use only (it reveals the real point to within a cell, which the real
 * offset prevents).
 */
export function fixtureCells(p: LatLng): { cell: Cell; wideCell: Cell } {
  const at = (step: 0.01 | 0.05) => {
    const lat = Math.max(-90, Math.min(90, Math.round(p.lat / step) * step));
    let lng = Math.round(p.lng / step) * step;
    if (lng > 180) lng -= 360;
    if (lng < -180) lng += 360;
    const cell = parseCell(lat.toFixed(2), lng.toFixed(2), step);
    if (!cell) throw new GeocodeError();
    return cell;
  };
  return { cell: at(0.01), wideCell: at(0.05) };
}
