"use client";

import { useEffect, useRef, useState } from "react";
import { formatDueAt } from "@/components/request-form";
import { useT } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/config";
import { msg } from "@/i18n/msg";
import type { CardOutcome, ConversationView, LoanCard } from "./types";

// What screen readers hear about the other person's doings in an open chat
// (plan 4.11, docs/copy-en.md 39.14). Your own actions aren't announced
// (focus moves to the card's outcome instead).

const POSTED: Partial<Record<LoanCard["kind"], string>> = {
  request: msg("{name} wants to borrow {item}."),
  return_time: msg("{name} proposed a return time for {item}: {date}."),
  approved: msg("{name} approved your request for {item}."),
  return_check: msg("{name} says {item} is back. Check it."),
  queue_offer: msg("Your turn: {title}."),
  address_update: msg("{name} shared a new meeting address for {item}."),
};
const LOCKED: Partial<Record<CardOutcome, string>> = {
  declined: msg("{name} declined your request for {item}."),
  withdrawn: msg("{name} cancelled the request for {item}."),
  cancelled: msg("{name} cancelled the loan of {item}."),
  agreed: msg("{name} accepted the return time for {item}."),
  undone: msg("{name} undid the handoff of {item}."),
  undone_blocked: msg("{name} said they didn't get {item}, so the loan was cancelled."),
  not_back: msg("{name} says {item} isn't back yet."),
  returned_ok: msg("{name} marked {item} as returned OK."),
  damaged: msg("{name} marked {item} as damaged or lost."),
  passed: msg("{name} passed on {item}."),
  skipped: msg("{name} skipped your turn for {item}."),
};

/**
 * One polite live region per chat, always mounted (a region that arrives
 * with its text isn't read). It speaks for what arrives from the other
 * person after the chat opened: "New message from {name}" for a text, the
 * card's sentence for a card they posted or answered. `say` adds a line of
 * the chat's own (a block went through). Returns the region and `say`.
 */
export function useAnnouncements(view: ConversationView) {
  const t = useT();
  const [text, setText] = useState("");
  const seen = useRef<{ seq: number; outcomes: Map<string, CardOutcome | null> } | null>(null);
  const other = view.other;

  useEffect(() => {
    const outcomes = new Map<string, CardOutcome | null>();
    for (const item of view.items) if (item.type === "card") outcomes.set(item.card.id, item.card.outcome);
    const before = seen.current;
    seen.current = { seq: view.newestSeq, outcomes };
    if (!before || !other) return;
    const name = other.display_name;
    let line: string | null = null;
    for (const item of view.items) {
      if (item.type === "text") {
        if (item.message.seq > before.seq && item.message.sender_id === other.id) line = t("New message from {name}", { name });
        continue;
      }
      const c = item.card;
      // The date as the card shows it (DueAt with its zone), so what is heard matches what is seen.
      const vars = { name, item: c.item_title, title: c.item_title, date: c.due_at ? formatDueAt(new Date(c.due_at), LOCALE_INFO[t.locale].intl, true) : "" };
      if (c.seq > before.seq && c.from_id === other.id) {
        // An out card from the borrower: they said they have it; from the lender: they marked it handed off.
        const borrower = c.loan_id ? view.loans[c.loan_id]?.borrower_id === other.id : false;
        const key = c.kind === "out" ? (borrower ? msg("{name} has {item}.") : msg("{name} marked {item} as handed off to you.")) : (POSTED[c.kind] ?? null);
        if (key) line = t(key, vars);
      } else if (c.outcome && before.outcomes.get(c.id) === null && c.outcome_by === other.id) {
        const key = LOCKED[c.outcome];
        if (key) line = t(key, vars);
      }
    }
    if (line) setText(line);
  }, [view.items, view.newestSeq, view.loans, other, t]);

  return {
    region: (
      <p role="status" aria-live="polite" className="sr-only">
        {text}
      </p>
    ),
    say: setText,
  };
}
