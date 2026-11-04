"use client";

import { useState, useTransition } from "react";
import { closeLoan } from "@/components/borrowing/actions";
import { DAMAGE_NOTE_MIN, DAMAGE_NOTE_SHORT, SAVE_ERROR } from "@/components/borrowing/shared";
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
import { Button } from "@/components/ui/button";
import { FocusStatus } from "@/components/focus-status";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ReturnTimeLine } from "@/components/request-form";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { WRITES_ENABLED } from "@/lib/domain";

// Lender closes a handed-off loan: loans.status -> 'returned' | 'damaged' (+ damage_note),
// via closeLoan (lender only, enforced by the loans_before_update trigger). With
// WRITES_ENABLED off it shows a preview notice instead.
export function ReturnCheck({
  loanId,
  itemTitle,
  borrowerName,
  borrowerId,
  amountLabel,
  damageWaived,
  dueAt = null,
  dueAgreed = false,
}: {
  loanId: string;
  itemTitle: string;
  borrowerName: string;
  borrowerId: string | null; // null once the borrower deleted their account
  amountLabel: string;
  damageWaived: boolean;
  /** The return time (ISO), proposed or agreed; null when none was proposed. It never blocks the check. */
  dueAt?: string | null;
  /** The other person accepted dueAt. */
  dueAgreed?: boolean;
}) {
  const t = useT();
  const [choice, setChoice] = useState<"" | "returned" | "damaged">("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState<null | "returned" | "damaged">(null);
  const [error, setError] = useState(false);
  // A damage report needs a short description (supabase/13: at least 10 characters).
  const [noteError, setNoteError] = useState(false);
  // An English source string (msg) from the save, translated when shown.
  const [saveError, setSaveError] = useState("");
  const [pending, startTransition] = useTransition();

  const save = (outcome: "returned" | "damaged") => {
    setSaveError("");
    if (!WRITES_ENABLED) return setSaved(outcome);
    startTransition(async () => {
      const res = await closeLoan(loanId, outcome, note, t.locale).catch(() => ({ ok: false as const, error: SAVE_ERROR }));
      if (res.ok) setSaved(outcome);
      else setSaveError(res.error);
    });
  };

  if (saved) {
    return (
      <FocusStatus className="rounded-lg border border-border bg-secondary p-4 font-bold text-secondary-foreground shadow-sm">
        {!WRITES_ENABLED
          ? t("Preview only: nothing was sent or saved yet.")
          : saved === "returned"
          ? t("Marked as returned OK. Thanks for lending!")
          : damageWaived
            ? t("Marked as damaged. You set no charge for this item, so nothing is owed.")
            : t("Marked as damaged. The damage price of {amount} applies; sort it out with the borrower.", { amount: amountLabel })}
      </FocusStatus>
    );
  }

  const noteId = `damage-note-${loanId}`;

  return (
    <form
      className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm"
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        if (!choice) return setError(true);
        if (choice === "damaged") {
          // Code points, as the server and the database count them.
          if (Array.from(note.trim()).length < DAMAGE_NOTE_MIN) {
            setNoteError(true);
            return document.getElementById(noteId)?.focus();
          }
          return setConfirming(true);
        }
        save("returned");
      }}
    >
      <div>
        <h3 className="text-lg font-bold">{t("How did it come back?")}</h3>
        <p className="text-sm">
          {/* No borrower id: the account was deleted, which has its own sentence
              (some languages attach words to a name that don't fit "Deleted account"). */}
          {borrowerId
            ? t.rich("{item}, borrowed by {name}. Check the item and tell us. This closes the loan.", {
                item: itemTitle,
                name: (
                  <Link href={`/profile/${borrowerId}`} className="font-bold underline underline-offset-4">
                    <bdi>{borrowerName}</bdi>
                  </Link>
                ),
              })
            : t.rich("{item}, borrowed by <b>Deleted account</b>. Check the item and tell us. This closes the loan.", {
                item: itemTitle,
                b: (c) => <strong>{c}</strong>,
              })}
        </p>
        <p className="text-sm font-bold">
          <ReturnTimeLine dueAt={dueAt} agreed={dueAgreed} zone />
        </p>
      </div>
      <RadioGroup
        value={choice}
        onValueChange={(v) => {
          setChoice(v as "returned" | "damaged");
          setError(false);
        }}
        aria-label={t("Return condition for {item}", { item: itemTitle })}
        className="gap-3"
      >
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
          <RadioGroupItem value="returned" className="mt-1" />
          <span>
            <span className="block font-bold">{t("Returned OK")}</span>
            <span className="text-sm">{t("Everything's fine. Nobody owes anything.")}</span>
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
          <RadioGroupItem value="damaged" className="mt-1" />
          <span>
            <span className="block font-bold">{t("Damaged or lost")}</span>
            <span className="text-sm">
              {damageWaived
                ? t("The item came back damaged, or didn't come back. You set no charge if damaged, so nothing is owed.")
                : t("The item came back damaged, or didn't come back. The damage price of {amount} applies.", {
                    amount: amountLabel,
                  })}
            </span>
          </span>
        </label>
      </RadioGroup>
      {error && <p role="alert" className="text-sm font-bold text-destructive">{t("Please pick one.")}</p>}
      {choice === "damaged" && (
        <div className="space-y-2">
          <Label htmlFor={noteId}>{t("What happened?")}</Label>
          <Textarea
            id={noteId}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setNoteError(false);
            }}
            maxLength={1000}
            placeholder={t("e.g. cracked screen, missing parts")}
            aria-invalid={noteError}
            aria-describedby={noteError ? `${noteId}-error` : undefined}
          />
          {noteError && (
            <p id={`${noteId}-error`} role="alert" className="text-sm font-bold text-destructive">
              {t(DAMAGE_NOTE_SHORT)}
            </p>
          )}
          <p className="text-xs">
            {t(
              "You and the borrower settle this directly. The site doesn't collect or hold payment. Photos from handoff and return can help.",
            )}
          </p>
        </div>
      )}
      <p className="text-xs">{t("Normal wear and tear isn't damage.")}</p>
      {saveError && <p role="alert" className="text-sm font-bold text-destructive">{t(saveError)}</p>}
      <Button type="submit" disabled={pending}>{t("Save")}</Button>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Mark as damaged?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {damageWaived
                ? t("This tells the borrower it came back damaged. You set no charge for this item, so nothing is owed.")
                : t("This tells the borrower the damage price of {amount} applies. You can add a note on what happened.", {
                    amount: amountLabel,
                  })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Go back")}</AlertDialogCancel>
            <AlertDialogAction onClick={() => save("damaged")}>{t("Mark as damaged")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
}
