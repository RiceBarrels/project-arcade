"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { MemberAvatar } from "@/components/member-avatar";
import { Badge } from "@/components/ui/badge";
import { UnreadBadge } from "./unread-badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useT } from "@/i18n/client";
import { stripLocale } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { msg, msgCtx } from "@/i18n/msg";
import { loadMoreConversations, useConversations, useWarmConversations } from "@/lib/messages/use-conversations";
import { outcomeLabel } from "./cards/copy";
import { daysAgo, shortDate, timeOfDay } from "./format";
import { MESSAGE_REMOVED } from "./message-row";
import { useInBrowser, useIntl } from "./time";
import { DELETED_ACCOUNT, type CardKind, type ConversationPage, type ConversationSummary } from "./types";

type PreviewRole = "lender" | "borrower";

const OPEN_PREVIEW: Record<CardKind, string> = {
  request: msg("Request: {item}"),
  return_time: msg("Return time: {item}"),
  approved: msg("Approved: {item}"),
  out: msg("Out on loan: {item}"),
  return_check: msg("Return check: {item}"),
  queue_offer: msg("Your turn: {item}"),
  address_update: msg("New meeting address: {item}"),
};
const QUEUE_OWNER_PREVIEW = msg("Queue offer: {item}");
const LOCKED_PREVIEW = msgCtx("chat preview", "{outcome}: {item}");

/**
 * The messages section's sidebar, md and up (plan 4.2): "Messages" and the
 * list. In the section's layout, so it stays mounted while chats switch; the
 * current chat is marked from the URL (a new chat's first message replaces
 * the URL in place, which usePathname follows). `initial`: the server's first
 * page, so the first frame already has the rows; without it the list loads
 * in the browser. `preview`: the sample list (/messages/preview); only its
 * sample chat is a link.
 */
export function ConversationSidebar({
  initial = null,
  preview = null,
  warm = false,
}: {
  initial?: ConversationPage | null;
  preview?: PreviewRole | null;
  warm?: boolean;
}) {
  const t = useT();
  return (
    <>
      <h2 className="shrink-0 px-4 pt-4 pb-2 text-lg font-bold">{t("Messages")}</h2>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-3">
        <ChatList initial={initial} preview={preview} warm={warm} />
      </div>
    </>
  );
}

/**
 * The phone list's fallback while the server's first page loads (app/[locale]/messages/page.tsx): the
 * list this device already read in the background for the signed-in member ("use more prefetch" 3A,
 * lib/messages/use-conversations.ts), else `fallback` (the skeleton). The server's page then takes over.
 */
export function WarmChatList({ fallback }: { fallback: React.ReactNode }) {
  const warm = useWarmConversations();
  return warm ? <ChatList warm /> : fallback;
}

/**
 * The desktop sidebar's fallback (app/[locale]/messages/layout.tsx), the same way; nothing otherwise, and
 * never on the sample chat. The path is read only once there is a list to show, inside its own boundary:
 * the layout's static frame (where this renders nothing) can't read the URL of a chat page.
 */
export function WarmConversationSidebar() {
  const warm = useWarmConversations();
  return warm ? (
    <Suspense fallback={null}>
      <WarmSidebarBody />
    </Suspense>
  ) : null;
}

function WarmSidebarBody() {
  const path = stripLocale(usePathname());
  return path === "/messages/preview" ? null : <ConversationSidebar warm />;
}

/**
 * The chat list: the phone's /messages page, and the desktop sidebar (plan
 * 4.4). Newest activity first; each row the person, when, and one line of
 * what happened last; "Your move" when a card waits for you; the unread
 * count, the name in bold. "Show more" loads the next page.
 */
export function ChatList({
  initial = null,
  preview = null,
  warm = false,
}: {
  initial?: ConversationPage | null;
  preview?: PreviewRole | null;
  /** Shown from the store while the server's page loads (WarmChatList). */
  warm?: boolean;
}) {
  const t = useT();
  const pathname = stripLocale(usePathname());
  const { rows, next, loaded } = useConversations(initial, preview, warm);
  if (loaded && rows.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>{t("No chats yet.")}</EmptyTitle>
          <EmptyDescription>{t("Say hi from someone's profile, or ask to borrow something.")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1">
        {rows.map((row) => {
          // The sample list: only the sample chat opens; the other sample rows aren't links (they have no page).
          const href = row.id === "preview" ? `/messages/preview${preview ? `?as=${preview}` : ""}` : preview ? null : `/messages/${row.id}`;
          return (
            <li key={row.id}>
              <ConversationRow row={row} href={href} current={href !== null && pathname === href.split("?")[0]} />
            </li>
          );
        })}
      </ul>
      {next && (
        <Button type="button" variant="outline" size="sm" className="self-center" onClick={() => void loadMoreConversations()}>
          {t("Show more")}
        </Button>
      )}
    </div>
  );
}

/** One chat in the list: a link to it, or with no `href` (the sample list's other rows) the same row, not a link. */
function ConversationRow({ row, href, current }: { row: ConversationSummary; href: string | null; current: boolean }) {
  const t = useT();
  const name = row.other ? <bdi dir="auto">{row.other.display_name}</bdi> : t(DELETED_ACCOUNT);
  const item = row.lastItemTitle ? <bdi dir="auto">{row.lastItemTitle}</bdi> : "";
  const line = row.iBlocked
    ? t.rich("You blocked {name}", { name })
    : row.lastType === "card" && row.lastCardKind
      ? row.lastCardOutcome
        ? t.rich(LOCKED_PREVIEW, {
            outcome: t.rich(outcomeLabel(row.lastCardOutcome, row.lastFromMe ? "me" : "other", "none") ?? "", { name }),
            item,
          })
        : t.rich(row.lastCardKind === "queue_offer" && row.lastFromMe ? QUEUE_OWNER_PREVIEW : OPEN_PREVIEW[row.lastCardKind], { item })
      : row.lastPreview === null
        ? row.lastSeq > 0
          ? t(MESSAGE_REMOVED)
          : t("Nothing here yet")
        : row.lastFromMe
          ? t.rich("You: {text}", { text: <bdi dir="auto">{row.lastPreview}</bdi> })
          : <bdi dir="auto">{row.lastPreview}</bdi>;
  const body = (
    <>
      <ItemMedia>
        <MemberAvatar size="lg" />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="flex w-full min-w-0 items-baseline gap-2">
          <span className={`min-w-0 flex-1 truncate ${row.unread > 0 ? "font-bold" : "font-medium"}`}>{name}</span>
          <ListTime iso={row.lastActivityAt} />
        </ItemTitle>
        {/* On the open chat's fill (secondary), the muted lines take the fill's own text colour: muted on it is
            3.83:1 light, 2.09 dark (4号's review, 2026-11-06). */}
        <ItemDescription className="flex w-full min-w-0 items-center gap-2 group-aria-[current=page]/item:text-secondary-foreground">
          <span className="min-w-0 flex-1 truncate">{line}</span>
          {row.needsYou && <Badge variant="secondary">{t("Your move")}</Badge>}
          {row.unread > 0 && <UnreadBadge count={row.unread} />}
        </ItemDescription>
      </ItemContent>
    </>
  );
  if (href === null) return <Item size="sm">{body}</Item>;
  return (
    <Item asChild size="sm" className="aria-[current=page]:bg-secondary aria-[current=page]:text-secondary-foreground">
      <Link href={href} aria-current={current ? "page" : undefined}>
        {body}
      </Link>
    </Item>
  );
}

/** When a row last changed: the time today, "Yesterday", or the date (in the browser only, D26). */
function ListTime({ iso }: { iso: string }) {
  const t = useT();
  const intl = useIntl();
  const browser = useInBrowser();
  if (!browser) return null;
  const ago = daysAgo(iso);
  return (
    <time dateTime={new Date(iso).toISOString()} className="shrink-0 text-xs font-medium text-muted-foreground group-aria-[current=page]/item:text-secondary-foreground">
      {ago === 0 ? timeOfDay(iso, intl) : ago === 1 ? t("Yesterday") : shortDate(iso, intl)}
    </time>
  );
}
