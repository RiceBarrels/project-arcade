"use client";

import { useState } from "react";
import { blockMember, unblockMember } from "@/components/blocks/actions";
import { BlockDialog } from "@/components/blocks/block-dialog";
import { ReportDialog } from "@/components/report-button";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { blockRisks } from "@/lib/cards";
import { setConversationState, useCardNow, useConversationById } from "@/lib/messages/store";
import { pollNow } from "@/lib/messages/use-feed";
import { PersonMenu } from "./person-menu";
import type { Person } from "./types";

const BLOCK_ERROR = msg("Couldn't block {name}. Please try again.");
const UNBLOCK_ERROR = msg("Couldn't unblock {name}. Please try again.");

/**
 * A chat's person menu with its dialogs (View profile, Report {name}, Block
 * or Unblock {name}): in the chat pane's header (md and up) and at the end of
 * the phone's back bar (TopBar's `end`, rendered by the chat page outside the
 * chat itself). It reads the chat's live state from the store by id, so both
 * agree with the composer; `iBlocked` is the server's answer until the store
 * has the chat. After a block or unblock the chat's state changes at once
 * (`onChange`, else the store) and the chat is fetched again (cards a block
 * closed lock). `preview`: the sample chat; nothing is sent.
 */
export function ChatPersonMenu({
  conversationId,
  other,
  iBlocked,
  onChange,
  preview = false,
}: {
  conversationId: string;
  other: Person;
  iBlocked: boolean;
  onChange?: (blocked: boolean) => void;
  preview?: boolean;
}) {
  const t = useT();
  const live = useConversationById(conversationId);
  const now = useCardNow(live?.renderedAt ?? 0);
  const blocked = live && !onChange ? live.state === "you_blocked" : iBlocked;
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [said, setSaid] = useState("");
  const name = <bdi dir="auto">{other.display_name}</bdi>;
  return (
    <>
      <PersonMenu person={other} blocked={blocked} profileLink onReport={() => setReporting(true)} onBlock={() => setBlocking(true)} />
      <p role="status" className="sr-only">
        {said}
      </p>
      <ReportDialog
        target="user"
        targetId={other.id}
        open={reporting}
        onOpenChange={setReporting}
        block={blocked ? undefined : { name: other.display_name }}
        onBlocked={() => (onChange ? onChange(true) : setConversationState(conversationId, "you_blocked"))}
      />
      <BlockDialog
        mode={blocked ? "unblock" : "block"}
        name={name}
        open={blocking}
        onOpenChange={setBlocking}
        risks={!blocked && live ? blockRisks(Object.values(live.loans), live.me.id, now) : []}
        onConfirm={async () => {
          if (preview) return msg("Preview only: nothing was sent or saved yet.");
          const act = blocked ? unblockMember : blockMember;
          const res = await act(other.id, t.locale).catch(() => ({ ok: false as const, error: blocked ? UNBLOCK_ERROR : BLOCK_ERROR }));
          if (!res.ok) return res.error;
          if (onChange) onChange(!blocked);
          else setConversationState(conversationId, blocked ? "ok" : "you_blocked");
          setSaid(blocked ? t("{name} is unblocked.", { name: other.display_name }) : t("{name} is blocked.", { name: other.display_name }));
          void pollNow(conversationId);
          return null;
        }}
      />
    </>
  );
}
