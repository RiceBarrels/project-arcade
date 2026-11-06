// ---- Chats: times in the viewer's own time zone (plan D26) -----------------
// The server can't know the viewer's time zone, so anything that depends on
// it (times of day, "Today", day dividers, the "{count} new" divider) renders
// in the browser only (time.tsx): nothing on the server and during hydration,
// then the real thing. Grouping never depends on the day, so the rows'
// structure is the same on both sides. Plain functions only here.

/** Messages from one sender this close together share one header (Discord's grouping), whatever the day. */
export const GROUP_MS = 7 * 60_000;

/** The local calendar day of a moment, as "2026-11-05" (for comparing days). */
export function localDay(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Whole local days from `iso`'s day to today (0 = today, 1 = yesterday). */
export function daysAgo(iso: string, now = Date.now()) {
  const a = new Date(iso);
  const b = new Date(now);
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((start(b) - start(a)) / 86_400_000);
}

/** A time of day ("2:05 PM"), in the page language. */
export function timeOfDay(iso: string, intl: string) {
  return new Intl.DateTimeFormat(intl, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}

/** A date without the time ("Nov 5, 2026"; the year only when it isn't this year). */
export function shortDate(iso: string, intl: string, now = Date.now()) {
  const d = new Date(iso);
  const sameYear = d.getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(intl, { year: sameYear ? undefined : "numeric", month: "short", day: "numeric" }).format(d);
}

/** Date and time in full, for a tooltip ("Wednesday, November 5, 2026 at 2:05 PM"). */
export function fullDateTime(iso: string, intl: string) {
  return new Intl.DateTimeFormat(intl, { dateStyle: "full", timeStyle: "short" }).format(new Date(iso));
}
