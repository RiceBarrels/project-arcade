"use client";

import { createContext, useContext } from "react";
import { msg } from "@/i18n/msg";
import { tapFeedback } from "@/lib/haptics";
import { applyDelta, setCardUi, useCardUi } from "@/lib/messages/store";
import type { CardActionInput, CardActionName, CardActionResult, CardButtonName, CardToolName, LoanCard } from "../types";

/** A card button's network or unknown failure (39.15). */
export const CARD_FAILED = msg("That didn't go through. Please try again.");

/**
 * How a chat's cards run their actions: the chat view provides it (1号's
 * cardAction, with the store's newestSeq as afterSeq; the sample chat its own
 * stand-in), so a card never imports the Server Action itself.
 */
export interface CardRunner {
  conversationId: string;
  run(input: Omit<CardActionInput, "afterSeq">): Promise<CardActionResult>;
  /** Fetch what changed now (after a claim, which goes through requestItem and returns no delta). */
  refresh(): void;
  /** The sample chat: nothing is sent; the dialogs say so. */
  preview: boolean;
}

const RunnerContext = createContext<CardRunner | null>(null);
export const CardRunnerProvider = RunnerContext.Provider;

/**
 * One card's actions. `run` marks the card pending (every copy of it: the
 * log's and the strip's, plan D24), sends the action, applies whatever
 * changed (also after a refusal: an answered card locks at once) and keeps
 * the error for the card to show. A second tap while one runs does nothing.
 * Resolves true when it went through.
 */
export function useCardRun(card: LoanCard) {
  const runner = useContext(RunnerContext);
  const ui = useCardUi(card.id);
  async function run(name: CardButtonName | CardToolName, action: CardActionName, extra?: { dueAt?: string; note?: string }) {
    if (!runner || ui.pending) return false;
    setCardUi(card.id, { pending: name, error: null });
    const res: CardActionResult = await runner
      .run({ cardId: card.id, action, ...extra })
      .catch(() => ({ ok: false as const, error: CARD_FAILED, delta: null }));
    if (res.delta) applyDelta(runner.conversationId, res.delta);
    setCardUi(card.id, { pending: null, error: res.ok ? null : res.error });
    if (res.ok) tapFeedback();
    return res.ok;
  }
  return { ui, run, runner, clearError: () => setCardUi(card.id, { error: null }) };
}
