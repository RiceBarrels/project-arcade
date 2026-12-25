import type { NextRequest } from "next/server";
import { mapViewProps } from "@/components/catalogue/map-view-data";
import { paramsFromSearch } from "@/components/catalogue/params";
import { getTFor } from "@/i18n/server";
import { isLocale } from "@/lib/site";

// The Map tab's data when it opens on a page that came without it (components/catalogue/map-view.tsx,
// MapLoader): the same data the page makes for ?view=map (map-view-data.tsx), as JSON for the client view.
// A Route Handler, not a Server Action: Next runs a page's Server Actions one at a time, and a read here must
// never hold up the person's navigation (Home, a search) while it is under way. Read-only, and never cached
// (private, no-store): each opening reads the selection as it is now. Only this site's own pages may read it
// (Sec-Fetch-Site; the browser keeps other sites from reading it anyway). Query: the catalogue's own keys (q,
// category, free, ready, bbox) plus hl, the page's language (search words match category names in it).

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET(request: NextRequest) {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return reply({ ok: false }, 403);
  const sp = request.nextUrl.searchParams;
  const hl = sp.get("hl");
  const p = paramsFromSearch(sp);
  try {
    const props = await mapViewProps({ ...p, view: "map" }, getTFor(isLocale(hl) ? hl : "en"));
    return reply({ ok: true, props });
  } catch {
    return reply({ ok: false }, 503);
  }
}
