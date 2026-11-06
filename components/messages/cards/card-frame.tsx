"use client";

import { useId, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { useT } from "@/i18n/client";
import { MessageTime } from "../time";
import type { CardView, LoanCard } from "../types";
import { OUTCOME_FORMAT, outcomeLabel, stageLabel } from "./copy";

/**
 * The shell of every loan card in a chat (plan 4.5, 4.8): an article named
 * by its title (the card's sentence, which names the item), under the stage
 * word ("Request", "Out on loan") and when it was posted, then `children`
 * (its facts), then the footer: the viewer's buttons while it is open, or
 * once it is locked the outcome line in their place ("Approved · 11:41 PM")
 * and no buttons at all.
 *
 * Locking while on screen: the buttons go at once and the outcome line fades
 * in (opacity only, globals.css, Chats; the card's height changes at once
 * and the log keeps the view steady: plan D30 as changed by review M2). The
 * outcome line can take focus (tabIndex -1): the card's dialogs move focus
 * to it when they close, since the button that opened them is gone (M10).
 */
export function CardFrame({
  card,
  view,
  title,
  name,
  children,
  footer,
  outcomeRef,
}: {
  card: LoanCard;
  view: CardView;
  title: React.ReactNode;
  /** The other person's name as a node, for the outcome line. */
  name: React.ReactNode;
  children?: React.ReactNode;
  /** Buttons, waiting lines and reasons, while the card is open. */
  footer?: React.ReactNode;
  outcomeRef?: React.Ref<HTMLParagraphElement>;
}) {
  const t = useT();
  const titleId = useId();
  // Locked while this was mounted (open when it first showed): the outcome fades in.
  const [openAtMount] = useState(card.outcome === null);
  const label = card.outcome ? outcomeLabel(card.outcome, view.outcomeBy, view.role) : null;
  return (
    <article aria-labelledby={titleId} className="w-full max-w-md">
      <Card size="sm" tone="quiet">
        <CardHeader>
          <p className="flex flex-wrap items-baseline gap-x-2 text-xs font-semibold text-muted-foreground">
            <span>{t(stageLabel(card.kind, view.role))}</span>
            <MessageTime iso={card.created_at} className="font-medium" />
          </p>
          <h3 id={titleId} className="font-bold break-words">
            {title}
          </h3>
        </CardHeader>
        {children && <CardContent className="flex flex-col gap-2">{children}</CardContent>}
        {label ? (
          <CardFooter>
            <p
              ref={outcomeRef}
              tabIndex={-1}
              data-card-outcome=""
              data-fresh={openAtMount ? "" : undefined}
              className="text-sm font-semibold outline-none"
            >
              {card.outcome_at ? (
                t.rich(OUTCOME_FORMAT, {
                  outcome: t.rich(label, { name }),
                  time: <MessageTime iso={card.outcome_at} className="font-medium text-muted-foreground" />,
                })
              ) : (
                t.rich(label, { name })
              )}
            </p>
          </CardFooter>
        ) : (
          footer && <CardFooter className="flex-col items-stretch gap-3">{footer}</CardFooter>
        )}
      </Card>
    </article>
  );
}
