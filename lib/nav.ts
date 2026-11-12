import { msg } from "@/i18n/msg";
import { isLocale } from "./site";

// Mobile navigation model (docs/copy-en.md 18.2, 41.4): three tab pages, and
// everything opened from them (an item, a thread, settings, the queue)
// pushed on top. Me is a round button in the top bar (components/mobile/
// top-bar.tsx) whose page is pushed too, with its own sub-pages under it. A
// search or a chip on Home stays on Home (the results show there,
// components/catalogue/params.ts), so it doesn't slide. Following a link
// slides forward, Back slides back, switching tabs cross-fades in place
// (linkDirection below; the tab bar and the site name: nav-effects.tsx).

export type TabKey = "home" | "lending" | "messages";

export const TABS: { key: TabKey; href: string; label: string }[] = [
  { key: "home", href: "/", label: msg("Home") },
  { key: "lending", href: "/lending", label: msg("Lending") },
  { key: "messages", href: "/messages", label: msg("Messages") },
];

/** Path segments after the locale, e.g. "/zh/item/abc" -> ["item", "abc"]. */
function segments(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  return isLocale(parts[0]) ? parts.slice(1) : parts;
}

/**
 * Which bottom tab a path belongs to (null for pages outside the tabs, like
 * /login, and for Me and its sub-pages: Me is pushed from the top bar, and
 * its pages have a back bar, not the tab bar). Items belong to Home (the
 * search, chips and rows start there).
 */
export function activeTab(pathname: string): TabKey | null {
  const [first = ""] = segments(pathname);
  switch (first) {
    case "":
    case "item":
      return "home";
    case "lending": // /lending/new (listing an item) included
      return "lending";
    case "messages":
      return "messages";
    default:
      return null;
  }
}

// Single-segment pages reached from a tab (or Me's button) rather than being one.
const SUBPAGES = new Set([
  "profile", "queue", "language", "appearance", "settings", "terms", "privacy", "forgot-password", "reset-password", "check-email", "verify-failed", "welcome",
]);

/**
 * Top-level pages: the tab pages and the other one-segment pages that stand on
 * their own (/login, /changelog...). Moving between two of them is a switch,
 * like a native tab bar, not a step deeper.
 */
export function isTopLevel(pathname: string) {
  const s = segments(pathname);
  return s.length === 0 || (s.length === 1 && !SUBPAGES.has(s[0]));
}

/**
 * Slide direction for following a link: a link always pushes a new page, so
 * it slides forward, wherever it leads (a thread to a profile, an item to the
 * queue). Two exceptions stay instant: top-level page to top-level page (a
 * link to /login; the tab bar and the top bar's name never get here: they
 * cross-fade, nav-effects.tsx), and the same page in another language. Going
 * back is never a link's job: the Back button and the browser's history do it
 * (components/mobile/top-bar.tsx, nav-effects.tsx).
 */
export function linkDirection(from: string, to: string): "forward" | null {
  if (segments(from).join("/") === segments(to).join("/")) return null;
  if (isTopLevel(from) && isTopLevel(to)) return null;
  return "forward";
}
