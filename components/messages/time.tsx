"use client";

import { useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/config";
import { daysAgo, fullDateTime, shortDate, timeOfDay } from "./format";

// Chat times in the viewer's own time zone, rendered in the browser only
// (plan D26; format.ts): nothing on the server and while hydrating.

const noSubscribe = () => () => {};

/** false on the server and while hydrating, true after. */
export function useInBrowser() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

/** The page language's Intl locale. */
export function useIntl() {
  return LOCALE_INFO[useT().locale].intl;
}

/**
 * When a message was sent: the time of day today, "Yesterday 2:05 PM", or the
 * date and time; the whole date in `title` for a pointer. `short`: the time
 * of day only (the gutter of a grouped message, shown on hover or focus).
 */
export function MessageTime({ iso, short = false, className }: { iso: string; short?: boolean; className?: string }) {
  const t = useT();
  const intl = useIntl();
  const browser = useInBrowser();
  if (!browser) return null;
  const time = timeOfDay(iso, intl);
  const ago = daysAgo(iso);
  const text = short || ago === 0 ? time : ago === 1 ? t("Yesterday {time}", { time }) : `${shortDate(iso, intl)} ${time}`;
  return (
    <time dateTime={new Date(iso).toISOString()} title={fullDateTime(iso, intl)} className={className}>
      {text}
    </time>
  );
}

/** A day divider's words: "Today", "Yesterday" or the date. */
export function DayLabel({ iso }: { iso: string }) {
  const t = useT();
  const intl = useIntl();
  const ago = daysAgo(iso);
  return ago === 0 ? t("Today") : ago === 1 ? t("Yesterday") : shortDate(iso, intl);
}
