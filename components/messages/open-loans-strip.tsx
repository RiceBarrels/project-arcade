"use client";

import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { cardView } from "@/lib/cards";
import { stageLabel } from "./cards/copy";
import type { ConversationView, LoanCard } from "./types";

/**
 * The open-loans strip under the bar (plan 4.3, D21, S12 b): one chip per
 * loan or offer still in progress in this chat, its stage and item, whatever
 * part of the chat is loaded. A chip whose card waits for you is filled.
 * Tapping one goes to its card (`onJump`). A row of the column that doesn't
 * scroll with the log, so it stays in view.
 */
export function OpenLoansStrip({ view, now, onJump }: { view: ConversationView; now: number; onJump: (card: LoanCard) => void }) {
  const t = useT();
  // One chip per loan or offer: its open stage card, else its open return-time card.
  const chips = new Map<string, LoanCard>();
  for (const card of view.openCards) {
    const key = card.loan_id ?? `offer:${card.queue_entry_id}`;
    const had = chips.get(key);
    if (!had || (had.kind === "return_time" && card.kind !== "return_time")) chips.set(key, card);
  }
  if (chips.size === 0) return null;
  return (
    <nav aria-label={t("Open loans")} className="shrink-0">
      <ul className="flex gap-2 overflow-x-auto overscroll-x-contain pb-2 [scrollbar-width:none] md:px-4 md:py-2 [&::-webkit-scrollbar]:hidden">
        {[...chips.values()].map((card) => {
          const loan = card.loan_id ? (view.loans[card.loan_id] ?? null) : null;
          const offer = card.queue_entry_id ? (view.offers[card.queue_entry_id] ?? null) : null;
          const v = cardView(card, { loan, offer, meeting: null, viewerId: view.me.id, now });
          return (
            <li key={card.id} className="shrink-0">
              <Button type="button" size="sm" variant={v.needsYou ? "secondary" : "outline"} className="max-w-64" onClick={() => onJump(card)}>
                <span className="font-semibold">{t(stageLabel(card.kind, v.role))}</span>
                <bdi dir="auto" className="min-w-0 truncate font-medium">
                  {card.item_title}
                </bdi>
              </Button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
