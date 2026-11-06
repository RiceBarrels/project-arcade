"use client";

import { useId, useState } from "react";
import { DAMAGE_NOTE_MIN, DAMAGE_NOTE_SHORT } from "@/components/borrowing/shared";
import { CheckField } from "@/components/check-field";
import { returnTimeError, ReturnTimeField } from "@/components/request-form";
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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

// The dialogs behind a card's buttons (plan 1.5, 4.8). While the action runs
// the dialog stays open, its confirming button aria-busy and the way back
// disabled; a refusal shows in the dialog (role="alert"). When it closes
// after the card locked, focus goes to the card's outcome line (the button
// that opened it is gone, so Radix would drop focus on the page, M10);
// otherwise back to that button, as usual.

interface Common {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pending: boolean;
  /** An English source string from the last try. */
  error: string | null;
  /** The card's outcome line, once it is locked. */
  outcomeRef: React.RefObject<HTMLParagraphElement | null>;
}

/**
 * Keeps the dialog open while its action runs. On close, focus goes to the outcome line when the card
 * locked, otherwise back to the button that opened it: these dialogs open from state, without a Radix
 * Trigger, and Radix only gives focus back to its own trigger.
 */
function useDialogProps({ open, onOpenChange, pending, outcomeRef }: Common) {
  // The element that had focus when the dialog opened, kept past the close (focus moves after the exit animation).
  const [opener, setOpener] = useState<{ el: HTMLElement | null; open: boolean }>({ el: null, open: false });
  if (open && !opener.open) {
    setOpener({ el: typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null, open: true });
  }
  if (!open && opener.open) setOpener({ el: opener.el, open: false });
  return {
    onOpenChange: (next: boolean) => {
      if (!next && pending) return;
      onOpenChange(next);
    },
    onCloseAutoFocus: (e: Event) => {
      e.preventDefault();
      const el = outcomeRef.current;
      if (el?.isConnected) el.focus();
      else if (opener.el?.isConnected) opener.el.focus({ preventScroll: true });
    },
  };
}

function ErrorLine({ error }: { error: string | null }) {
  const t = useT();
  return error ? (
    <p role="alert" className="text-sm font-bold text-destructive">
      {t(error)}
    </p>
  ) : null;
}

/** A confirm: title, what it does, the confirming button and the way back (plan 1.5). */
export function ConfirmDialog({
  title,
  children,
  confirm,
  back,
  onConfirm,
  ...common
}: Common & { title: React.ReactNode; children: React.ReactNode; confirm: string; back: string; onConfirm: () => void }) {
  const t = useT();
  const { onOpenChange, onCloseAutoFocus } = useDialogProps(common);
  return (
    <AlertDialog open={common.open} onOpenChange={onOpenChange}>
      <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle className="break-words">{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="flex flex-col gap-2">{children}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <ErrorLine error={common.error} />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={common.pending}>{t(back)}</AlertDialogCancel>
          <AlertDialogAction
            aria-busy={common.pending || undefined}
            onClick={(e) => {
              e.preventDefault();
              if (!common.pending) onConfirm();
            }}
          >
            {t(confirm)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Approve (the lender, a request card): the return time, required, and what
 * approving shares (the listing's meeting address, or that none is set).
 */
export function ApproveDialog({
  name,
  shares,
  onApprove,
  ...common
}: Common & { name: React.ReactNode; shares: string | null; onApprove: (dueAt: string) => void }) {
  const t = useT();
  const id = useId();
  const [draft, setDraft] = useState("");
  const [tried, setTried] = useState(false);
  const draftError = tried ? returnTimeError(draft) : null;
  return (
    <ConfirmDialog
      {...common}
      title={t("Approve this request?")}
      confirm={msg("Approve")}
      back={msg("Go back")}
      onConfirm={() => {
        setTried(true);
        if (!returnTimeError(draft)) onApprove(draft);
      }}
    >
      <p>{t("Propose a return time. The borrower can accept it or suggest another one in the messages.")}</p>
      <div className="text-foreground">
        <ReturnTimeField id={`${id}-due`} value={draft} onChange={setDraft} error={draftError ? t(draftError) : undefined} />
      </div>
      <p className="font-medium text-foreground">
        {shares
          ? t.rich("Approving shares your meeting address with {name}: {address}", {
              name,
              address: (
                <bdi dir="auto" className="break-words">
                  {shares}
                </bdi>
              ),
            })
          : t("You haven't set a meeting place yet. You can agree one in messages.")}
      </p>
    </ConfirmDialog>
  );
}

/** Share the listing's meeting address (the lender's tool on approved and out cards): it shows what will be shared. */
export function ShareDialog({
  name,
  address,
  onShare,
  ...common
}: Common & { name: React.ReactNode; address: string | null; onShare: () => void }) {
  const t = useT();
  return (
    <ConfirmDialog {...common} title={t.rich("Share this meeting address with {name}?", { name })} confirm={msg("Share")} back={msg("Go back")} onConfirm={onShare}>
      {address && (
        <p dir="auto" className="text-base font-medium break-words text-foreground ltr:text-left rtl:text-right">
          {address}
        </p>
      )}
    </ConfirmDialog>
  );
}

/**
 * Checking the return (the lender): "Check the return" on an out card asks
 * how it came back (`start="choose"`: Returned OK, or Damaged or lost with
 * a note); "Damaged or lost" on a return check card starts at the note. A
 * damage report then asks once more (section 13), saying whether the damage
 * price applies. `damageReason`: why damage can't be reported yet (the
 * choice is then unavailable, with the reason under it).
 */
export function ReturnCheckDialog({
  start,
  item,
  name,
  amount,
  waived,
  damageReason,
  onDone,
  ...common
}: Common & {
  start: "choose" | "damaged";
  item: React.ReactNode;
  name: React.ReactNode;
  /** The damage price, formatted. */
  amount: string;
  waived: boolean;
  damageReason: React.ReactNode | null;
  onDone: (result: "ok" | "damaged", note: string) => void;
}) {
  const t = useT();
  const id = useId();
  const [choice, setChoice] = useState<"" | "ok" | "damaged">(start === "damaged" ? "damaged" : "");
  const [note, setNote] = useState("");
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [missing, setMissing] = useState(false);
  const [short, setShort] = useState(false);
  const { onOpenChange, onCloseAutoFocus } = useDialogProps(common);

  function next() {
    if (!choice) return setMissing(true);
    if (choice === "ok") return onDone("ok", "");
    // Code points, as the server and the database count them.
    if (Array.from(note.trim()).length < DAMAGE_NOTE_MIN) {
      setShort(true);
      return document.getElementById(`${id}-note`)?.focus();
    }
    setStep("confirm");
  }

  return (
    <AlertDialog
      open={common.open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o && !common.pending) setStep("form");
      }}
    >
      <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
        {step === "confirm" ? (
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Mark as damaged?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {waived
                ? t("This tells the borrower it came back damaged. You set no charge for this item, so nothing is owed.")
                : t("This tells the borrower the damage price of {amount} applies. You can add a note on what happened.", { amount })}
            </AlertDialogDescription>
          </AlertDialogHeader>
        ) : (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>{t("How did it come back?")}</AlertDialogTitle>
              <AlertDialogDescription>
                {t.rich("{item}, borrowed by {name}. Check the item and tell us. This closes the loan.", { item, name })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {start === "choose" && (
              <RadioGroup
                value={choice}
                onValueChange={(v) => {
                  setChoice(v as "ok" | "damaged");
                  setMissing(false);
                }}
                aria-label={t("How did it come back?")}
                aria-invalid={missing}
                className="gap-3"
              >
                <label className="flex cursor-pointer items-start gap-3">
                  <RadioGroupItem value="ok" className="mt-1" />
                  <span>
                    <span className="block font-bold">{t("Returned OK")}</span>
                    <span className="text-sm">{t("Everything's fine. No damage price is due.")}</span>
                  </span>
                </label>
                <label className={damageReason ? "flex items-start gap-3 opacity-50" : "flex cursor-pointer items-start gap-3"}>
                  <RadioGroupItem value="damaged" disabled={!!damageReason} aria-describedby={damageReason ? `${id}-wait` : undefined} className="mt-1" />
                  <span>
                    <span className="block font-bold">{t("Damaged or lost")}</span>
                    <span className="text-sm">
                      {waived
                        ? t("The item came back damaged, or didn't come back. You set no charge if damaged, so nothing is owed.")
                        : t("The item came back damaged, or didn't come back. The damage price of {amount} applies.", { amount })}
                    </span>
                  </span>
                </label>
              </RadioGroup>
            )}
            {damageReason && (
              <p id={`${id}-wait`} className="text-sm font-medium">
                {damageReason}
              </p>
            )}
            {missing && (
              <p role="alert" className="text-sm font-bold text-destructive">
                {t("Please pick one.")}
              </p>
            )}
            {choice === "damaged" && !damageReason && (
              <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-note`}>{t("What happened?")}</Label>
                <Textarea
                  id={`${id}-note`}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    setShort(false);
                  }}
                  aria-invalid={short}
                  aria-describedby={short ? `${id}-short` : undefined}
                  placeholder={t("e.g. cracked screen, missing parts")}
                />
                {short && (
                  <p id={`${id}-short`} role="alert" className="text-sm font-bold text-destructive">
                    {t(DAMAGE_NOTE_SHORT)}
                  </p>
                )}
                <p className="text-xs">{t("Normal wear and tear isn't damage.")}</p>
              </div>
            )}
          </>
        )}
        <ErrorLine error={common.error} />
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={common.pending}
            onClick={(e) => {
              if (step === "confirm") {
                e.preventDefault();
                setStep("form");
              }
            }}
          >
            {t("Go back")}
          </AlertDialogCancel>
          <AlertDialogAction
            aria-busy={common.pending || undefined}
            onClick={(e) => {
              e.preventDefault();
              if (common.pending) return;
              if (step === "confirm") onDone("damaged", note.trim());
              else next();
            }}
          >
            {step === "confirm" ? t("Mark as damaged") : choice === "ok" ? t("Returned OK") : t("Save")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Claim a queue offer (the person in line): the item page's three
 * confirmations (the damage price, safety, 18+), then a request through
 * requestItem, as on the item page (it keeps the damage-price check against
 * a price changed meanwhile). The request card it starts arrives with the
 * chat's next fetch.
 */
export function ClaimDialog({
  title,
  price,
  waived,
  onClaim,
  ...common
}: Common & {
  title: React.ReactNode;
  /** The damage price, formatted. */
  price: string;
  waived: boolean;
  onClaim: () => void;
}) {
  const t = useT();
  const id = useId();
  const [ackDamage, setAckDamage] = useState(false);
  const [ackSafety, setAckSafety] = useState(false);
  const [adult, setAdult] = useState(false);
  const [tried, setTried] = useState(false);
  return (
    <ConfirmDialog
      {...common}
      title={t.rich("Your turn: {title}.", { title })}
      confirm={msg("Claim it")}
      back={msg("Go back")}
      onConfirm={() => {
        setTried(true);
        if (ackDamage && ackSafety && adult) onClaim();
      }}
    >
      <div className="flex flex-col gap-4 text-foreground">
        <CheckField
          id={`${id}-damage`}
          checked={ackDamage}
          onChange={setAckDamage}
          error={tried && !ackDamage ? t("Please confirm the damage price to send your request.") : undefined}
          helper={t("The site doesn't take or hold any payment.")}
        >
          {waived
            ? t("I understand the lender has set no charge if this item comes back damaged or lost, and I'll still take good care of it.")
            : t("I understand that if this item comes back damaged or lost, I'll owe the lender the damage price of {price}, and we'll settle it directly.", {
                price,
              })}
        </CheckField>
        <CheckField
          id={`${id}-safety`}
          checked={ackSafety}
          onChange={setAckSafety}
          error={tried && !ackSafety ? t("Please confirm to continue.") : undefined}
          helper={t("The site doesn't inspect or guarantee items. Check it over before it goes out, and again before you use it.")}
        >
          {t("I'm responsible for the safety of this item while I have it. I'll check it before use and use it appropriately.")}
        </CheckField>
        <CheckField
          id={`${id}-adult`}
          checked={adult}
          onChange={setAdult}
          error={tried && !adult ? t("You need to be 18 or older to borrow.") : undefined}
          helper={t("You must be at least 18 to use this site.")}
        >
          {t("I'm 18 or older.")}
        </CheckField>
      </div>
    </ConfirmDialog>
  );
}
