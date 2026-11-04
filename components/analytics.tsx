"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { paramsFromSearch, resultsPath } from "@/components/catalogue/params";
import { isLocale } from "@/lib/site";

// Vercel Web Analytics (page views only; the package sends nothing outside
// production). No custom events, no user ids. Before anything leaves the
// browser the URL is scrubbed:
// - query string and hash dropped (search terms, ?next=, tokens),
// - ids replaced with placeholders: /zh/item/<id> -> /zh/item/[id],
//   /en/messages/<loanId> -> /en/messages/[loanId], /en/profile/<id> -> /en/profile/[id]
//   (the language prefix is kept, everything after the id is dropped),
// - unknown sections become "[...]",
// - /auth/* (email links) and paths outside a known language are not sent at all.
// The catalogue's results live on the home page's query string. A page view
// is only sent when a page is really opened (a load, or a link from another
// page: the package sends one when the path changes), never for a search, a
// chip or Back/Forward within the home page (only the query changes there).
// When the home page is opened with a filter, that one view is labelled
// /<locale>/results/<what>: the category slug and/or the quick filter,
// "search" for search words and "area" for a map area ("Search this area"),
// never the words or the area (components/catalogue/params.ts, resultsPath). E.g.
// /en?q=tent&category=camping -> /en/results/camping/search.

const ID_SEGMENT: Record<string, string> = { item: "[id]", messages: "[loanId]", profile: "[id]" };
// Page sections sent as they are; anything else (a mistyped URL) becomes "[...]".
const SECTIONS = new Set([
  "queue", "lending", "profile", "item", "messages", "settings", "login", "signup", "terms", "privacy",
  "check-email", "forgot-password", "reset-password", "verify-failed", "welcome", "language", "appearance",
  "changelog", "access",
]);

/** `search`: the query to read the home page's filters from when `raw` has none (the current page's). */
export function scrubUrl(raw: string, search = ""): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const [locale, section, id] = url.pathname.split("/").filter(Boolean);
  if (!isLocale(locale)) return null;
  if (!section) {
    const query = url.search ? url.searchParams : new URLSearchParams(search);
    return `${url.origin}${resultsPath(locale, paramsFromSearch(query)) ?? `/${locale}`}`;
  }
  let path = `/${locale}/${SECTIONS.has(section) ? section : "[...]"}`;
  // /lending/new is a page, not an id.
  if (id) path += `/${ID_SEGMENT[section] ?? (section === "lending" && id === "new" ? "new" : "[...]")}`;
  return `${url.origin}${path}`;
}

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  // The event's URL may come without the query: the current one is the same page's.
  const here = new URL(window.location.href);
  const same = (() => {
    try {
      return new URL(event.url).pathname === here.pathname;
    } catch {
      return false;
    }
  })();
  const url = scrubUrl(event.url, same ? here.search : "");
  return url ? { ...event, url } : null;
}

export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />;
}
