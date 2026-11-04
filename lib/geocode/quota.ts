import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { GeocodeError } from "./errors";
import { geocoderMode } from "./index";

// The daily geocoding caps (supabase/23, geocode_take): one count per call,
// per user and for the whole site, per UTC day. Taken before the provider is
// asked, so a refused call costs the provider nothing. In fixture mode an
// in-memory counter with the same per-user caps stands in, so local runs
// need no database function and write nothing.

export type QuotaKind = "search" | "reverse" | "label";

type Client = Awaited<ReturnType<typeof createClient>>;

const FIXTURE_CAPS: Record<QuotaKind, number> = { search: 60, reverse: 10, label: 20 };
const fixtureUsed = new Map<string, number>();

/** true: go ahead; false: a daily cap is reached (rate_limited). GeocodeError when it can't be checked. */
export async function takeQuota(supabase: Client, userId: string, kind: QuotaKind): Promise<boolean> {
  const mode = geocoderMode();
  if (mode === "fixture") {
    const day = new Date().toISOString().slice(0, 10);
    for (const k of fixtureUsed.keys()) if (!k.startsWith(`${day}|`)) fixtureUsed.delete(k);
    const key = `${day}|${userId}|${kind}`;
    const n = fixtureUsed.get(key) ?? 0;
    if (n >= FIXTURE_CAPS[kind]) return false;
    fixtureUsed.set(key, n + 1);
    return true;
  }
  // No provider: nothing to count (and nothing to call).
  if (!mode) throw new GeocodeError();
  const { data, error } = await supabase.rpc("geocode_take", { p_kind: kind });
  if (error || typeof data !== "boolean") throw new GeocodeError();
  return data;
}
