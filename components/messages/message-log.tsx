"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { CategoryArtwork } from "@/components/illustrations";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useT } from "@/i18n/client";
import { itemKey, markRead } from "@/lib/messages/store";
import { ChatCard } from "./cards/chat-card";
import { ConversationStart } from "./conversation-start";
import { GROUP_MS, localDay } from "./format";
import { MessageRow } from "./message-row";
import { RowActiveProvider } from "./row-focus";
import { DayLabel, useInBrowser } from "./time";
import { DELETED_ACCOUNT, type ConversationView, type LoanCard, type Person, type TextMessage, type TimelineItem } from "./types";
import { useChatScroll } from "./use-chat-scroll";

type Row =
  | { kind: "day"; key: string; iso: string }
  | { kind: "new"; key: string; count: number }
  | { kind: "text"; key: string; message: TextMessage; head: boolean; sender: Person | null; fresh: boolean }
  | { kind: "card"; key: string; card: LoanCard; fresh: boolean };

const seqOf = (item: TimelineItem) => (item.type === "text" ? item.message.seq : item.card.seq);
const timeOf = (item: TimelineItem) => (item.type === "text" ? item.message.created_at : item.card.created_at);

/**
 * The rows of the log. Texts from one sender within GROUP_MS of each other,
 * with nothing between, share one header (the day doesn't matter, so the
 * server and the browser build the same rows). In the browser only (they
 * need the viewer's time zone or the read mark as it was on opening): day
 * dividers, and "{count} new" before the first unread item from the other
 * person; a divider starts a new group (review M3).
 */
function buildRows(
  items: TimelineItem[],
  { me, other, readAt, newestAt, browser }: { me: Person; other: Person | null; readAt: number; newestAt: number; browser: boolean },
): Row[] {
  const rows: Row[] = [];
  const mine = (item: TimelineItem) => (item.type === "text" ? item.message.sender_id === me.id : item.card.from_id === me.id);
  const unread = (item: TimelineItem) => seqOf(item) > readAt && !mine(item) && !(item.type === "card" && item.card.kind === "address_update");
  const firstNew = browser ? items.findIndex(unread) : -1;
  let prev: TimelineItem | null = null;
  items.forEach((item, i) => {
    let divided = false;
    if (browser && (!prev || localDay(timeOf(prev)) !== localDay(timeOf(item)))) {
      rows.push({ kind: "day", key: `day:${localDay(timeOf(item))}:${i}`, iso: timeOf(item) });
      divided = true;
    }
    if (i === firstNew) {
      rows.push({ kind: "new", key: "new", count: items.slice(i).filter(unread).length });
      divided = true;
    }
    const fresh = !mine(item) && seqOf(item) > newestAt;
    if (item.type === "card") rows.push({ kind: "card", key: itemKey(item), card: item.card, fresh });
    else {
      const m = item.message;
      const p = prev?.type === "text" ? prev.message : null;
      const head = divided || !p || p.sender_id !== m.sender_id || Date.parse(m.created_at) - Date.parse(p.created_at) > GROUP_MS;
      const sender = m.sender_id === me.id ? me : other && m.sender_id === other.id ? other : null;
      rows.push({ kind: "text", key: itemKey(item), message: m, head, sender, fresh });
    }
    prev = item;
  });
  return rows;
}

/**
 * A chat's message log (plan 4.5-4.7): a section with a hidden heading and
 * a "Skip to message box" link, then its own scroller (where it is scrolled:
 * use-chat-scroll.ts) holding "Show earlier messages" or the start of the
 * chat, and the rows. "Back to newest" floats at the bottom while scrolled
 * back, with how many new items arrived meanwhile.
 *
 * Keyboard (one Tab stop, review S5): only the active row (the newest, or
 * the last one focused) is in the Tab order, and so are only its own
 * controls; Up and Down move between rows, Home and End to the ends, Enter
 * or the menu key goes into the row's toolbar or card buttons, Escape comes
 * back out. Touch: a tap on a text shows its toolbar (S9).
 */
export function MessageLog({
  view,
  now,
  target,
  fieldId,
  readAt,
  newestAt,
  sent,
  loadingOlder,
  onLoadOlder,
  onRetry,
  onReport,
}: {
  view: ConversationView;
  now: number;
  /** data-row key of the row to open at (a ?loan= card); null: the newest. */
  target: string | null;
  /** The composer's text box, for the skip link. */
  fieldId: string;
  /** The read mark and the newest seq when the chat opened (the "{count} new" divider; which rows fade in). */
  readAt: number;
  newestAt: number;
  /** Goes up by one with each message you send (the log goes to the newest). */
  sent: number;
  loadingOlder: boolean;
  onLoadOlder: () => void;
  onRetry: (clientId: string) => void;
  onReport: (message: TextMessage) => void;
}) {
  const t = useT();
  const headingId = useId();
  const browser = useInBrowser();
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const { away, toNewest } = useChatScroll(scroller, list, target, sent);
  const [active, setActive] = useState<string | null>(null);
  const [toolbar, setToolbar] = useState<string | null>(null);
  const [said, setSaid] = useState<{ text: string; error: boolean } | null>(null);
  const touch = useRef(false);
  // The newest seq when "Back to newest" appeared: what came after it is new.
  const [awayFrom, setAwayFrom] = useState<number | null>(null);
  if (away && awayFrom === null) setAwayFrom(view.newestSeq);
  if (!away && awayFrom !== null) setAwayFrom(null);

  // Read up to the newest row on screen, while the log is at the newest and the tab is visible (plan 1.11,
  // D25). A page kept hidden runs no effects, so it never marks anything read.
  const newestReal = view.items.reduce((max, i) => Math.max(max, i.type === "text" ? i.message.seq : i.card.seq), 0);
  useEffect(() => {
    if (away || newestReal === 0) return;
    const mark = () => document.visibilityState === "visible" && markRead(view.id, newestReal);
    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [away, newestReal, view.id]);

  const rows = buildRows(view.items, { me: view.me, other: view.other, readAt, newestAt, browser });
  const keys = rows.flatMap((r) => (r.kind === "text" || r.kind === "card" ? [r.key] : []));
  const activeKey = active && keys.includes(active) ? active : (keys.at(-1) ?? null);
  const newSince =
    awayFrom === null
      ? 0
      : view.items.filter((i) => (i.type === "text" ? i.message.sender_id !== view.me.id : i.card.from_id !== view.me.id) && (i.type === "text" ? i.message.seq : i.card.seq) > awayFrom).length;
  const name = view.other ? <bdi dir="auto">{view.other.display_name}</bdi> : t(DELETED_ACCOUNT);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setSaid({ text: t("Text copied"), error: false });
    } catch {
      setSaid({ text: t("Couldn't copy. Select the text and copy it yourself."), error: true });
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLOListElement>) {
    const el = e.target as HTMLElement;
    const rowEls = [...(list.current?.querySelectorAll<HTMLElement>(":scope > li[data-row]") ?? [])];
    const row = el.closest<HTMLElement>("li[data-row]");
    if (!row) return;
    if (e.key === "Escape" && el !== row) {
      e.preventDefault();
      setToolbar(null);
      row.focus();
      return;
    }
    if (el !== row) return;
    const i = rowEls.indexOf(row);
    const to =
      e.key === "ArrowDown" ? rowEls[i + 1] : e.key === "ArrowUp" ? rowEls[i - 1] : e.key === "Home" ? rowEls[0] : e.key === "End" ? rowEls.at(-1) : null;
    if (to) {
      e.preventDefault();
      to.focus();
      return;
    }
    if (e.key === "Enter" || e.key === "ContextMenu") {
      const first = row.querySelector<HTMLElement>("[role=toolbar] button, [data-slot=card] button, [data-slot=card] a[href]");
      if (first) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <section aria-labelledby={headingId} className="relative flex min-h-0 flex-1 flex-col">
      <h2 id={headingId} className="sr-only">
        {t.rich("Chat with {name}", { name })}
      </h2>
      <a
        href={`#${fieldId}`}
        className="sr-only z-10 rounded-full bg-background px-4 py-2 font-semibold focus-visible:not-sr-only focus-visible:absolute focus-visible:start-2 focus-visible:top-2 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {t("Skip to message box")}
      </a>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain [overflow-anchor:none] max-md:scroll-pb-[var(--chat-dock-h,0px)] max-md:pb-[var(--chat-dock-h,0px)] md:px-2">
        {view.olderCursor !== null ? (
          <div className="flex justify-center py-3">
            <Button type="button" variant="outline" size="sm" aria-busy={loadingOlder || undefined} onClick={() => !loadingOlder && onLoadOlder()}>
              {t("Show earlier messages")}
            </Button>
          </div>
        ) : (
          <ConversationStart other={view.other} />
        )}
        <ol
          ref={list}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => (touch.current = e.pointerType === "touch")}
          className="flex flex-col pb-3"
        >
          {rows.map((r) => {
            if (r.kind === "day" || r.kind === "new") {
              return (
                <li key={r.key} className="flex items-center gap-3 px-2 py-3 text-xs font-semibold text-muted-foreground">
                  <Separator className="flex-1" />
                  {r.kind === "day" ? <DayLabel iso={r.iso} /> : t.plural(r.count, "{count} new", "{count} new")}
                  <Separator className="flex-1" />
                </li>
              );
            }
            const on = r.key === activeKey;
            return (
              <li
                key={r.key}
                data-row={r.key}
                data-fresh={r.fresh ? "" : undefined}
                data-toolbar={toolbar === r.key ? "" : undefined}
                tabIndex={on ? 0 : -1}
                onFocus={() => setActive(r.key)}
                onClick={(e) => {
                  if (!touch.current || r.kind !== "text" || (e.target as HTMLElement).closest("a, button")) return;
                  setToolbar((k) => (k === r.key ? null : r.key));
                }}
                className={`group/row relative flex gap-3 rounded-lg px-2 outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 data-toolbar:bg-muted/40 ${
                  r.kind === "card" ? "my-2 py-1" : r.kind === "text" && r.head ? "mt-3 py-0.5" : "py-0.5"
                }`}
              >
                <RowActiveProvider value={on}>
                  {r.kind === "text" ? (
                    <MessageRow
                      message={r.message}
                      sender={r.sender}
                      head={r.head}
                      toolbar={toolbar === r.key}
                      onCopy={copy}
                      onReport={r.sender && r.sender.id !== view.me.id && !r.message.removed ? onReport : null}
                      onRetry={onRetry}
                    />
                  ) : (
                    <CardRow card={r.card} view={view} now={now} />
                  )}
                </RowActiveProvider>
              </li>
            );
          })}
        </ol>
      </div>
      {said?.error && (
        <p role="alert" className="sr-only">
          {said.text}
        </p>
      )}
      <p role="status" className="sr-only">
        {said && !said.error ? said.text : ""}
      </p>
      {away && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center max-md:bottom-[calc(var(--chat-dock-h,0px)+0.75rem)]">
          <Button type="button" variant="secondary" size="sm" className="pointer-events-auto shadow-sm" onClick={toNewest}>
            <ArrowDown aria-hidden />
            {t("Back to newest")}
            {newSince > 0 && <span className="font-bold">{t.plural(newSince, "{count} new", "{count} new")}</span>}
          </Button>
        </div>
      )}
    </section>
  );
}

/** A card's row: the item's artwork in the avatar's place, then the card. */
function CardRow({ card, view, now }: { card: LoanCard; view: ConversationView; now: number }) {
  const loan = card.loan_id ? (view.loans[card.loan_id] ?? null) : null;
  const offer = card.queue_entry_id ? (view.offers[card.queue_entry_id] ?? null) : null;
  const category = loan?.item_category ?? offer?.item?.category ?? null;
  return (
    <>
      <div className="flex w-10 shrink-0 justify-center pt-1">
        {category && card.item_id && <CategoryArtwork slug={category} className="size-10 rounded-lg p-0.5" />}
      </div>
      <ChatCard
        card={card}
        me={view.me}
        other={view.other}
        loan={loan}
        offer={offer}
        meeting={card.loan_id ? (view.meeting[card.loan_id] ?? null) : null}
        now={now}
        state={view.state}
      />
    </>
  );
}
