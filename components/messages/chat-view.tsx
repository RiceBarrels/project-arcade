"use client";

import { useId, useState } from "react";
import { blockMember, unblockMember } from "@/components/blocks/actions";
import { BlockDialog } from "@/components/blocks/block-dialog";
import { scrollerOf } from "@/components/catalogue/motion";
import { ReportDialog } from "@/components/report-button";
import { useRouter, useT } from "@/i18n/client";
import { localePath } from "@/i18n/config";
import { msg } from "@/i18n/msg";
import {
  addLocalMessage,
  dropLocalMessage,
  markLocalMessage,
  newestSeqOf,
  resolveLocalMessage,
  seedConversation,
  setConversationState,
  useCardNow,
  useConversation,
} from "@/lib/messages/store";
import { loadOlder as fetchOlder, pollNow, useFeed } from "@/lib/messages/use-feed";
import { newId } from "@/lib/uuid";
import { cardAction, confirmAdult, sendMessage, startConversation } from "./actions";
import { CardRunnerProvider, type CardRunner } from "./cards/card-run";
import { ChatColumn } from "./chat-column";
import { PREVIEW_ACTIONS, type ChatActions } from "./chat-actions";
import { Composer } from "./composer";
import { ConversationHeader } from "./conversation-header";
import { MessageLog } from "./message-log";
import { OpenLoansStrip } from "./open-loans-strip";
import { ChatPersonMenu } from "./chat-person-menu";
import { SendStateNotice } from "./send-state-notice";
import { useAnnouncements } from "./use-announcements";
import {
  DELETED_ACCOUNT,
  type ConversationView as View,
  type LoanCard,
  type NewConversationView,
  type SendState,
  type StartState,
  type TextMessage,
} from "./types";

const SEND_ERROR = msg("Couldn't send your message. Please try again.");
const ADULT_ERROR = msg("Something went wrong. Please try again.");
const UNBLOCK_ERROR = msg("Couldn't unblock {name}. Please try again.");
const ADDRESS_HINT = msg("No need to type the address here: messages stay after the loan.");

/** The Server Actions (1号: components/messages/actions.ts, components/blocks/actions.ts). */
const SERVER_ACTIONS: ChatActions = { sendMessage, startConversation, cardAction, confirmAdult, blockMember, unblockMember };

/**
 * `preview`: the sample chat (/messages/preview): nothing is sent (PREVIEW_ACTIONS) and nothing is
 * polled; as a string, its fixture parameters ("as=lender&state=ok"), so its older pages match.
 * `actions`: the Server Actions by default.
 */
type Source = { preview?: boolean | string; actions?: ChatActions };
const previewQuery = (preview: Source["preview"]) => (preview === undefined || preview === false ? undefined : preview === true ? "" : preview);

/** A chat (/messages/[conversationId], and the sample at /messages/preview). */
export function ConversationView({ view, preview, actions }: { view: View } & Source) {
  return <Chat initial={view} start={null} preview={previewQuery(preview)} actions={actions} />;
}

/** A new chat (/messages/with/[userId]) before its first message; it becomes the chat in place (D23). */
export function NewConversation({ start, preview, actions }: { start: NewConversationView } & Source) {
  return <Chat initial={null} start={start} preview={previewQuery(preview)} actions={actions} />;
}

/** The chat a new conversation shows until its first message: nothing in it yet (the store keeps it under a non-UUID id, so nothing is ever marked read). */
function placeholder(start: NewConversationView): View {
  return {
    id: `new:${start.other.id}`,
    me: start.me,
    other: start.other,
    state: "ok",
    items: [],
    openCards: [],
    olderCursor: null,
    newestSeq: 0,
    lastReadSeq: 0,
    loans: {},
    offers: {},
    meeting: {},
    focusLoanId: null,
    renderedAt: start.renderedAt,
  };
}

/**
 * One chat, from the server's view of it (plan 4.3-4.11). Everything after
 * the first render goes through the chat's store (lib/messages/store.ts): my
 * texts at once ("Sending…"), each card action's result, older pages, and
 * whatever arrives. The column (chat-column.tsx): the pane header (md and
 * up), the open-loans strip, the log, then the composer, or in its place the
 * notice saying why you can't send. A new chat is the same component with
 * nothing in it; its first send starts the conversation and the page becomes
 * that chat in place (the URL replaced, no navigation, so the composer and
 * the phone's keyboard stay, D23, review S8).
 */
function Chat({
  initial,
  start,
  preview,
  actions: given,
}: {
  initial: View | null;
  start: NewConversationView | null;
  preview?: string;
  actions?: ChatActions;
}) {
  const actions = preview !== undefined ? PREVIEW_ACTIONS : (given ?? SERVER_ACTIONS);
  const t = useT();
  const own = useId();
  const fieldId = `${own}-composer`;
  const [started, setStarted] = useState<View | null>(initial);
  const [empty] = useState(() => (start ? placeholder(start) : null));
  const view = useConversation((started ?? empty)!);
  const now = useCardNow(view.renderedAt);
  // As the chat opened: the "{count} new" divider and which rows fade in stay put while it is open.
  const [readAt] = useState(view.lastReadSeq);
  const [newestAt] = useState(view.newestSeq);
  // A new chat's own state until its first message (a refused start can change it).
  const [startState, setStartState] = useState<StartState | null>(start?.state ?? null);
  const state: SendState | StartState = !started && startState ? startState : view.state;
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [sent, setSent] = useState(0);
  const [sendError, setSendError] = useState<string | null>(null);
  const [reporting, setReporting] = useState<TextMessage | null>(null);
  const [unblocking, setUnblocking] = useState(false);
  const { region, say } = useAnnouncements(view);
  const router = useRouter();
  const id = view.id;
  const other = view.other;
  const name = other ? <bdi dir="auto">{other.display_name}</bdi> : t(DELETED_ACCOUNT);
  const newChat = !started;

  // Polled while it is the page shown (not the sample, not before its first message).
  useFeed(id, preview === undefined && !newChat);

  /** A state change known before the next poll (a block, a refused send, 18+ confirmed). */
  const changeState = (next: SendState | StartState) => {
    if (newChat) setStartState(next as StartState);
    else setConversationState(id, next as SendState);
  };

  const runner: CardRunner = {
    conversationId: id,
    preview: preview !== undefined,
    run: async (input) => {
      const res = await actions.cardAction({ ...input, afterSeq: newestSeqOf(id) }, t.locale);
      // Went through, but nothing was read back: the next poll brings it now.
      if (res.ok && !res.delta) void pollNow(id);
      return res;
    },
    refresh: () => void pollNow(id),
  };

  async function deliver(clientId: string, body: string) {
    setSendError(null);
    if (newChat && start) {
      const res = await actions.startConversation({ otherId: start.other.id, body, clientId }, t.locale).catch(() => ({ ok: false as const, error: SEND_ERROR }));
      if (!res.ok) {
        if ("state" in res && res.state) changeState(res.state);
        setSendError(res.error);
        return false;
      }
      seedConversation(res.view);
      setStarted(res.view);
      window.history.replaceState(null, "", localePath(`/messages/${res.conversationId}`, t.locale));
      return true;
    }
    addLocalMessage(id, body, clientId);
    const res = await actions.sendMessage({ conversationId: id, body, clientId }, t.locale).catch(() => ({ ok: false as const, error: SEND_ERROR }));
    if (res.ok) {
      // The sample chat's stand-in knows neither the sender nor the next seq.
      resolveLocalMessage(id, preview !== undefined ? { ...res.message, sender_id: view.me.id, seq: newestSeqOf(id) + 1 } : res.message);
      return true;
    }
    if ("state" in res && res.state) {
      dropLocalMessage(id, clientId);
      changeState(res.state);
    } else markLocalMessage(id, clientId, "failed");
    setSendError(res.error);
    return false;
  }

  async function loadOlder() {
    if (view.olderCursor === null || loadingOlder) return;
    setLoadingOlder(true);
    await fetchOlder(id, view.olderCursor, preview ?? "");
    setLoadingOlder(false);
  }

  // ?loan= (the page's focusLoanId): that loan's newest card in the log.
  const focusKey = (() => {
    if (!view.focusLoanId) return null;
    let best: LoanCard | null = null;
    for (const item of view.items) if (item.type === "card" && item.card.loan_id === view.focusLoanId && (!best || item.card.seq > best.seq)) best = item.card;
    return best ? `card:${best.id}` : null;
  })();
  function jumpTo(card: LoanCard) {
    const key = `card:${card.id}`;
    const row = document.querySelector<HTMLElement>(`[data-row="${CSS.escape(key)}"]`);
    if (row?.getClientRects().length) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // Centred, unless the card is taller than the log's visible part (between its scroll padding: on a
      // phone the composer floats over the end): then its top, so it starts in view (owner, 2026-11-06).
      const log = scrollerOf(row);
      const pad = getComputedStyle(log);
      const room = log.clientHeight - (parseFloat(pad.scrollPaddingTop) || 0) - (parseFloat(pad.scrollPaddingBottom) || 0);
      const block = row.getBoundingClientRect().height > room ? "start" : "center";
      row.scrollIntoView({ block, behavior: reduce ? "instant" : "smooth" });
      row.focus({ preventScroll: true });
      return;
    }
    // Not loaded: the page reads the window around it (?loan=, plan S5, M1). A search-param change
    // re-renders the page with new props; nothing remounts, and the log scrolls to it when it arrives.
    // The rest of the query stays (the sample's ?as= and ?state=).
    if (card.loan_id) {
      const query = new URLSearchParams(window.location.search);
      query.set("loan", card.loan_id);
      router.replace(`/messages/${id}?${query}`, { scroll: false });
    }
  }

  const loanOn = Object.values(view.loans).some((l) => l.status === "approved" || l.status === "handed_off");
  const menu = other ? (
    <ChatPersonMenu
      conversationId={id}
      other={other}
      iBlocked={state === "you_blocked"}
      onChange={(blocked) => changeState(blocked ? "you_blocked" : "ok")}
      preview={preview !== undefined}
    />
  ) : null;

  return (
    <CardRunnerProvider value={runner}>
      {region}
      <ChatColumn
        header={<ConversationHeader other={other} menu={menu} />}
        strip={newChat ? null : <OpenLoansStrip view={view} now={now} onJump={jumpTo} />}
        log={
          <MessageLog
            view={view}
            now={now}
            target={focusKey}
            fieldId={fieldId}
            readAt={readAt}
            newestAt={newestAt}
            sent={sent}
            loadingOlder={loadingOlder}
            onLoadOlder={() => void loadOlder()}
            onRetry={(clientId) => {
              const row = view.items.find((i) => i.type === "text" && i.message.client_id === clientId);
              if (row?.type !== "text") return;
              markLocalMessage(id, clientId, "sending");
              void deliver(clientId, row.message.body);
            }}
            onReport={setReporting}
          />
        }
        composer={
          state === "ok" && other ? (
            <Composer
              name={other.display_name}
              fieldId={fieldId}
              error={sendError ? t(sendError, { name: other.display_name }) : null}
              hint={loanOn ? t(ADDRESS_HINT) : null}
              onSend={(body) => {
                setSent((n) => n + 1);
                void deliver(newId(), body);
              }}
            />
          ) : (
            <SendStateNotice
              state={state === "ok" ? "deleted" : state}
              name={name}
              start={newChat}
              onUnblock={() => setUnblocking(true)}
              onConfirmAdult={async () => {
                const res = await actions
                  .confirmAdult(newChat && start ? { otherId: start.other.id } : { conversationId: id }, t.locale)
                  .catch(() => ({ ok: false as const, error: ADULT_ERROR }));
                if (!res.ok) return res.error;
                say(t("Thanks. You can send messages now."));
                if (res.state === "ok" || res.state === "you_blocked" || res.state === "unavailable" || res.state === "deleted" || res.state === "adult_only")
                  changeState(res.state);
                return null;
              }}
            />
          )
        }
      />
      {other && reporting !== null && (
        <ReportDialog
          target="message"
          targetId={reporting.id}
          open
          onOpenChange={(o) => !o && setReporting(null)}
          block={state === "you_blocked" ? undefined : { name: other.display_name }}
          onBlocked={() => changeState("you_blocked")}
        />
      )}
      {other && (
        <BlockDialog
          mode="unblock"
          name={name}
          open={unblocking}
          onOpenChange={setUnblocking}
          onConfirm={async () => {
            const res = await actions.unblockMember(other.id, t.locale).catch(() => ({ ok: false as const, error: UNBLOCK_ERROR }));
            if (!res.ok) return res.error;
            changeState("ok");
            say(t("{name} is unblocked.", { name: other.display_name }));
            void pollNow(id);
            return null;
          }}
        />
      )}
    </CardRunnerProvider>
  );
}
