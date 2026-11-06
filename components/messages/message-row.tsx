"use client";

import { Copy, Flag } from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { msg, msgCtx } from "@/i18n/msg";
import { useRowTabIndex } from "./row-focus";
import { MessageTime, useInBrowser } from "./time";
import { DELETED_ACCOUNT, type Person, type TextMessage } from "./types";

export const MESSAGE_REMOVED = msg("[message removed]");
const GROUP_PREFIX = msgCtx("message group", "{name}, {time}");

/**
 * One text in a chat's log (plan 4.5, Discord's layout): plain text, start
 * aligned, no bubbles. The first row of a group shows the avatar, the name
 * (a link to the profile) and the time; later rows show only their time, in
 * the avatar's place, on hover or focus, and screen readers hear "{name},
 * {time}" before them. A removed text (its sender deleted their account) is
 * "[message removed]" under "Deleted account"; the stored text is never
 * shown. Your own text on its way says "Sending…", or "Not sent." with Try
 * again. The toolbar (Copy text; Report message on the other person's
 * texts) shows on hover, on keyboard focus, or after a tap on a touch
 * screen (`toolbar`); long-press stays the phone's own text selection.
 */
export function MessageRow({
  message,
  sender,
  head,
  toolbar,
  onCopy,
  onReport,
  onRetry,
}: {
  message: TextMessage;
  /** Who sent it; null: a deleted account. */
  sender: Person | null;
  head: boolean;
  /** Shown by a tap (touch screens). */
  toolbar: boolean;
  onCopy: (text: string) => void;
  /** null: no Report (your own text, or a removed one). */
  onReport: ((message: TextMessage) => void) | null;
  onRetry: (clientId: string) => void;
}) {
  const t = useT();
  const browser = useInBrowser();
  const tabIndex = useRowTabIndex();
  const removed = message.removed || !sender;
  const name = sender ? <bdi dir="auto">{sender.display_name}</bdi> : t(DELETED_ACCOUNT);
  return (
    <>
      {/* The gutter time is for sight; screen readers hear it in the row's "{name}, {time}". */}
      <div aria-hidden={head ? undefined : true} className="flex w-10 shrink-0 justify-center">
        {head ? (
          <MemberAvatar size="lg" />
        ) : (
          <MessageTime
            iso={message.created_at}
            short
            className="pt-0.5 text-xs leading-5 font-medium text-muted-foreground opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 group-data-toolbar/row:opacity-100"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        {head ? (
          <p className="flex flex-wrap items-baseline gap-x-2">
            {sender ? (
              <Link href={`/profile/${sender.id}`} tabIndex={tabIndex} className="font-bold break-words underline-offset-4 hover:underline">
                {name}
              </Link>
            ) : (
              <span className="font-bold">{name}</span>
            )}
            <MessageTime iso={message.created_at} className="text-xs font-medium text-muted-foreground" />
          </p>
        ) : (
          <span className="sr-only">{t.rich(GROUP_PREFIX, { name, time: browser ? <MessageTime iso={message.created_at} /> : "" })}</span>
        )}
        {removed ? (
          <p className="text-muted-foreground italic">{t(MESSAGE_REMOVED)}</p>
        ) : (
          <p dir="auto" className="whitespace-pre-wrap break-words">
            {message.body}
          </p>
        )}
        {message.local === "sending" && <p className="text-xs font-medium text-muted-foreground">{t("Sending…")}</p>}
        {message.local === "failed" && message.client_id && (
          <p className="flex flex-wrap items-center gap-x-2 text-xs font-bold text-destructive">
            {t("Not sent.")}
            <Button type="button" variant="link" size="xs" tabIndex={tabIndex} className="px-0" onClick={() => onRetry(message.client_id!)}>
              {t("Try again")}
            </Button>
          </p>
        )}
      </div>
      {!removed && !message.local && (
        <div
          role="toolbar"
          aria-label={t("More actions for this message")}
          data-shown={toolbar ? "" : undefined}
          className="absolute end-2 -top-3 hidden gap-0.5 rounded-lg bg-popover p-0.5 text-popover-foreground shadow-md group-hover/row:flex group-focus-within/row:flex data-shown:flex"
        >
          <Button type="button" variant="ghost" size="icon-sm" tabIndex={tabIndex} aria-label={t("Copy text")} title={t("Copy text")} onClick={() => onCopy(message.body)}>
            <Copy aria-hidden />
          </Button>
          {onReport && (
            <Button type="button" variant="ghost" size="icon-sm" tabIndex={tabIndex} aria-label={t("Report message")} title={t("Report message")} onClick={() => onReport(message)}>
              <Flag aria-hidden />
            </Button>
          )}
        </div>
      )}
    </>
  );
}
