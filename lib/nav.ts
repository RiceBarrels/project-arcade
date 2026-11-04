import { msg } from "@/i18n/msg";
import { isLocale } from "./site";

// Mobile navigation model (docs/copy-en.md 18.2): four tab pages, and
// everything opened from them (an item, a thread, settings, the queue)
// pushed on top. A search or a chip on Home stays on Home (the results show
// there, components/catalogue/params.ts), so it doesn't slide. Following a link slides forward, Back slides back,
// switching tabs doesn't slide (linkDirection below).

export type TabKey = "home" | "lending" | "messages" | "me";

export const TABS: { key: TabKey; href: string; label: string }[] = [
  { key: "home", href: "/", label: msg("Home") },
  { key: "lending", href: "/lending", label: msg("Lending") },
  { key: "messages", href: "/messages", label: msg("Messages") },
  { key: "me", href: "/profile", label: msg("Me") },
];

/** Path segments after the locale, e.g. "/zh/item/abc" -> ["item", "abc"]. */
function segments(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  return isLocale(parts[0]) ? parts.slice(1) : parts;
}

/**
 * Which bottom tab a path belongs to (null for pages outside the tabs, like
 * /login). Items belong to Home (the search, chips and rows start there);
 * the queue and the language page to Me, where their rows are.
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
    case "profile":
    case "settings":
    case "queue":
    case "language":
    case "appearance":
      return "me";
    default:
      return null;
  }
}

// Single-segment pages reached from a tab rather than being one.
const SUBPAGES = new Set([
  "queue", "language", "appearance", "settings", "terms", "privacy", "forgot-password", "reset-password", "check-email", "verify-failed", "welcome",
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
 * queue). Two exceptions stay instant: top-level page to top-level page (the
 * tab bar, the top bar's name), and the same page in another language. Going
 * back is never a link's job: the Back button and the browser's history do it
 * (components/mobile/top-bar.tsx, nav-effects.tsx).
 */
export function linkDirection(from: string, to: string): "forward" | null {
  if (segments(from).join("/") === segments(to).join("/")) return null;
  if (isTopLevel(from) && isTopLevel(to)) return null;
  return "forward";
}
