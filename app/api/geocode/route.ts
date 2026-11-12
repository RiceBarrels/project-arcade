import type { NextRequest } from "next/server";
import { cellsFor } from "@/lib/geocode/cells";
import { failureOf, reverse, search } from "@/lib/geocode";
import { takeQuota } from "@/lib/geocode/quota";
import { parseGeocodeRequest, readBody } from "@/lib/geocode/request";
import type { GeocodeErrorCode, GeocodeResponse } from "@/lib/geocode/types";
import { getCurrentUserId } from "@/lib/data/session";
import { WRITES_ENABLED } from "@/lib/domain";
import { createClient } from "@/lib/supabase/server";

// The listing form's geocoding (lib/geocode): POST only, JSON in and out,
// never cached. Body (lib/geocode/request.ts):
//   {kind:"search", q}                      -> {ok:true, results}  (at most 5)
//   {kind:"reverse", lat, lng}              -> {ok:true, results}  (the address there)
//   {kind:"cell", address, lat, lng, item?} -> {ok:true, cell, wideCell}  (no provider call, no quota;
//                                              item: the listing being edited, a UUID, sent only when editing)
//   anything failing                        -> {ok:false, error}
// Checked in this order: the request comes from this site's own pages (403),
// signed in (401), writes on (503), the body (400), then the daily caps for
// search and reverse (429). The beta gate (proxy.ts) answers first without its cookie,
// with a redirect: the form treats any reply that isn't this JSON as
// "unavailable". Nothing is logged; failures never say more than their code.

const STATUS: Record<GeocodeErrorCode, number> = { signed_out: 401, rate_limited: 429, unavailable: 503, invalid: 400, no_match: 404 };

function reply(body: GeocodeResponse, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const fail = (error: GeocodeErrorCode, status = STATUS[error]) => reply({ ok: false, error }, status);

/**
 * From this site's own pages, as Next checks its Server Actions
 * (app-render/action-handler.js): the Origin's host equals the host the
 * request was sent to (the first x-forwarded-host, else host; so a phone on
 * the LAN or a proxy in front works, unlike request.url, which Next builds
 * from the bind address). A browser that sends Sec-Fetch-Site must say
 * same-origin. No Origin (not a browser fetch) is refused.
 */
function fromOwnPage(request: NextRequest) {
  const origin = request.headers.get("origin");
  let originHost: string;
  try {
    originHost = origin && origin !== "null" ? new URL(origin).host : "";
  } catch {
    return false;
  }
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
  if (!originHost || !host || originHost !== host) return false;
  const site = request.headers.get("sec-fetch-site");
  return site === null || site === "same-origin";
}

export async function POST(request: NextRequest) {
  // Cross-site requests (a form or script on another site) never get this far.
  if (!fromOwnPage(request)) return fail("invalid", 403);
  try {
    const userId = await getCurrentUserId();
    if (userId === undefined) return fail("unavailable");
    if (!userId) return fail("signed_out");
    if (!WRITES_ENABLED) return fail("unavailable");

    const text = await readBody(request);
    const body = text === null ? null : parseGeocodeRequest(text);
    if (!body) return fail("invalid");

    const supabase = await createClient();
    if (body.kind === "cell") {
      const cells = await cellsFor(supabase, body.address, body.point, body.item);
      return cells.ok ? reply({ ok: true, cell: cells.cell, wideCell: cells.wideCell }) : fail(cells.error);
    }
    if (!(await takeQuota(supabase, userId, body.kind))) return fail("rate_limited");
    // A request the browser gave up on (newer typing aborts the older search) stops waiting and calling too.
    const results =
      body.kind === "search" ? await search(body.q, request.signal) : await reverse(body.point.lat, body.point.lng, "address", request.signal);
    return results.length ? reply({ ok: true, results }) : fail("no_match");
  } catch (e) {
    // GeocodeError, an outage, anything else: unavailable (or rate_limited when the provider said so), with nothing from the error.
    return fail(failureOf(e));
  }
}
