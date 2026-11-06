"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { BlockRisk } from "@/components/messages/types";

const BLOCK_LINES = [
  msg("Neither of you can message the other, ask to borrow the other's things or join the other's queues."),
  msg("Open requests between you close, and your places in each other's queues end."),
  msg("If you're lending them something that isn't handed over yet, that loan is cancelled and your meeting address stops showing."),
  msg("Loans you're borrowing, and anything already handed over, keep working through their cards. For an item of yours they already have, they still see your meeting address until it's back."),
  msg("They aren't told, but they may notice. They can still read your past messages and report you."),
];
const RISK = msg(
  "You marked {item} as handed off less than 24 hours ago. If {name} says they didn't get it, the loan is cancelled and the listing is taken down until you relist it. The handoff stays on record, so you can still report it.",
);

/**
 * Block or unblock a member (plan 1.8, 39.6). Blocking lists everything it
 * changes, and, for each loan where you are the lender and they could still
 * say they didn't get it, what that would do (`risks`, lib/cards.ts
 * blockRisks). The dialog stays open while it runs; a refusal shows in it.
 * `onConfirm` resolves to an English source string on failure, null when it
 * went through.
 */
export function BlockDialog({
  mode,
  name,
  open,
  onOpenChange,
  risks = [],
  onConfirm,
}: {
  mode: "block" | "unblock";
  name: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  risks?: BlockRisk[];
  onConfirm: () => Promise<string | null>;
}) {
  const t = useT();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <AlertDialog
      open={open}
      onOpenChange={(o) => {
        if (pending) return;
        if (!o) setError(null);
        onOpenChange(o);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">
            {mode === "block" ? t.rich("Block {name}?", { name }) : t.rich("Unblock {name}?", { name })}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            {mode === "block" ? (
              <div className="flex flex-col gap-2">
                <ul className="flex list-disc flex-col gap-1.5 ps-5">
                  {BLOCK_LINES.map((line) => (
                    <li key={line}>{t(line)}</li>
                  ))}
                </ul>
                {risks.map((r) => (
                  <p key={r.loan_id} className="font-bold text-foreground">
                    {t.rich(RISK, { item: <bdi dir="auto">{r.item_title}</bdi>, name })}
                  </p>
                ))}
              </div>
            ) : (
              <p>{t("You can message each other again, and ask to borrow each other's things. Closed requests, cancelled loans and ended queue places don't come back.")}</p>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm font-bold text-destructive">
            {t.rich(error, { name })}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>{t("Go back")}</AlertDialogCancel>
          <AlertDialogAction
            aria-busy={pending || undefined}
            onClick={async (e) => {
              e.preventDefault();
              if (pending) return;
              setPending(true);
              const failed = await onConfirm();
              setPending(false);
              setError(failed);
              if (!failed) onOpenChange(false);
            }}
          >
            {mode === "block" ? t("Block") : t("Unblock")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
