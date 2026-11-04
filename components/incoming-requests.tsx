"use client";

import { useRef, useState, useTransition } from "react";
import { acceptReturnTime, answerRequest, proposeReturnTime, skipOffer, type LoanAnswer } from "@/components/loans/actions";
import { cancelMyRequest, type ActionResult } from "@/components/borrowing/actions";
import { DUE_NOT_AGREED, DUE_PASSED_HANDOFF, DUE_PROPOSAL_PASSED, SAVE_ERROR } from "@/components/borrowing/shared";
import { LOAN_OPEN, LOAN_STATUS_LABEL } from "@/components/messages/types";
import { DueAt, LocalDay, returnTimeError, ReturnTimeField, useNow } from "@/components/request-form";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter, useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { msg } from "@/i18n/msg";
import type { LoanStatus } from "@/lib/domain";

// The loan card at the top of a thread (/messages/[loanId]), for both people:
// the lender approves (proposing a return time) or declines, hands the item
// over or cancels; the borrower can cancel before the handoff. Either person
// accepts the other's proposed return time or suggests another, while the
// loan is approved or handed off; the handoff waits for an agreed time that is
// still ahead. An agreed time stays in force until the other person accepts a
// new proposal, which is shown beside it (supabase/18). Times show in each viewer's own time zone, with its name, since
// the two people may be in different ones. Also the queue offers nobody
// answered on the lender's items (/messages, skip). The return check for items
// that are out is on /lending under "Out on loan" (ReturnCheck). After each
// answer the page data is refreshed from the server; the Server Actions and
// the database re-check who may do what.
// A deleted account (null name) gets its own sentences instead of "{name}":
// some languages attach a word to a person's name that doesn't fit "Deleted
// account". (Account deletion closes open requests and queue rows, so these
// are a fallback, not an expected state.)

export interface LoanCardData {
  loanId: string;
  status: LoanStatus;
  /** Which side the viewer is on (from the session, on the server). */
  role: "lender" | "borrower";
  itemTitle: string;
  /** The other person; null: the account was deleted. */
  other: { id: string; name: string } | null;
  requestedAt: string;
  /** Damage price snapshot, already formatted. */
  damage: string;
  /**
   * The return time (supabase/18), ISO: the agreed time (null until both agreed
   * once) and the pending proposal beside it (null when none), with who made
   * it: the viewer, the other person, or an account that was deleted. All
   * null before 18 runs.
   */
  due: { agreed: string | null; proposal: string | null; proposalBy: "me" | "other" | "deleted" | null };
  /**
   * Lender, while requested: the listing's meeting address that approving
   * shares (supabase/23), or null when none is set; undefined otherwise.
   */
  meetingAddress?: string | null;
}

export interface WaitingOffer {
  entryId: string;
  itemTitle: string;
  /** null: the account was deleted. */
  personName: string | null;
  offeredAt: string | null;
}

type Confirm = "approve" | "decline" | "handed_off" | "cancel" | "withdraw";


const NOTICE = "rounded-lg border border-border bg-secondary p-3 font-bold text-secondary-foreground";

/**
 * Runs one Server Action at a time, then announces the result in the
 * component's live region and parks focus on `focusRef` (the pressed button
 * may disappear with the new state).
 */
function useRun() {
  const t = useT();
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const focusRef = useRef<HTMLHeadingElement>(null);
  const run = (action: () => Promise<ActionResult>, done: string, after?: (ok: boolean) => void) => {
    if (pending) return;
    startTransition(async () => {
      const res = await action().catch(() => ({ ok: false as const, error: SAVE_ERROR }));
      setNotice(res.ok ? done : t(res.error));
      after?.(res.ok);
      // Also after a refusal: most mean the page is out of date (the other person
      // was faster, another tab answered, the loan was cancelled). Refreshing keeps
      // this card's own state (a time being picked) and shows the current one.
      router.refresh();
      focusRef.current?.focus();
    });
  };
  return { notice, pending, run, focusRef };
}

export function LoanCard({ loan }: { loan: LoanCardData }) {
  const t = useT();
  const { notice, pending, run, focusRef } = useRun();
  const now = useNow();
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  // A return time being picked (the approve dialog, or a new proposal on the
  // card), with its error once they tried to send it.
  const [proposing, setProposing] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftTried, setDraftTried] = useState(false);
  const { status, role, other, due } = loan;
  const name = other?.name ?? null;
  const lender = role === "lender";
  const open = status === "requested" || status === "approved" || status === "handed_off";
  // The return time is proposed when approving, and can be changed until the loan ends.
  const timed = status === "approved" || status === "handed_off";
  const draftError = draftTried ? returnTimeError(draft) : null;
  const agreedAt = due.agreed;
  const proposalAt = due.proposal;
  // Only known in the browser (now is null on the server).
  const agreedPassed = agreedAt !== null && now !== null && Date.parse(agreedAt) <= now;
  const proposalPassed = proposalAt !== null && now !== null && Date.parse(proposalAt) <= now;
  const canAccept = proposalAt !== null && due.proposalBy !== "me" && !proposalPassed;
  // supabase/18: the handoff needs an agreed time that is still ahead; a pending proposal doesn't block it.
  const handoffWhy = agreedAt === null ? t(DUE_NOT_AGREED) : agreedPassed ? t(DUE_PASSED_HANDOFF) : null;
  // Agreed and still ahead: only the handoff is left to arrange.
  const agreedAhead = agreedAt !== null && !agreedPassed;

  const answer = (a: LoanAnswer, done: string, dueAt?: string) => run(() => answerRequest(loan.loanId, a, t.locale, dueAt), done);

  const startDraft = () => {
    setDraft("");
    setDraftTried(false);
  };

  const sendProposal = () => {
    setDraftTried(true);
    if (returnTimeError(draft)) return;
    run(() => proposeReturnTime(loan.loanId, draft, t.locale), t("Proposal sent."), (ok) => ok && setProposing(false));
  };

  const accept = () => {
    const at = proposalAt;
    if (at) run(() => acceptReturnTime(loan.loanId, at, t.locale), t("Return time agreed."));
  };

  const who = (text: string, deleted: string) =>
    other && name !== null
      ? t.rich(text, {
          name: (
            <Link href={`/profile/${other.id}`} className="font-bold underline underline-offset-4">
              <bdi>{name}</bdi>
            </Link>
          ),
          item: loan.itemTitle,
        })
      : t(deleted, { item: loan.itemTitle });

  const title = lender
    ? status === "requested" || status === "approved"
      ? who(msg("{name} wants to borrow {item}."), msg("A deleted account wants to borrow {item}."))
      : status === "handed_off"
        ? who(msg("{name} has {item}."), msg("A deleted account has {item}."))
        : who(msg("{name} asked to borrow {item}."), msg("A deleted account asked to borrow {item}."))
    : status === "handed_off"
      ? who(msg("You're borrowing {item} from {name}."), msg("You're borrowing {item} from a deleted account."))
      : who(msg("You asked to borrow {item} from {name}."), msg("You asked to borrow {item} from a deleted account."));

  const hint = lender
    ? status === "approved"
      ? agreedAhead
        ? t("Agree a handoff time and place in the messages below. Mark it as handed off once they have it.")
        : t("Agree a return time above, and a handoff time and place in the messages below. Mark it as handed off once they have it.")
      : status === "handed_off"
        ? t.rich("When it comes back, check it under <link>Out on loan</link> in Lending.", {
            link: (c) => (
              <Link href="/lending" className="font-bold underline underline-offset-4">
                {c}
              </Link>
            ),
          })
        : null
    : status === "approved"
      ? agreedAhead
        ? t("Agree a handoff time and place in the messages below.")
        : t("Agree a return time above, and a handoff time and place in the messages below.")
      : null;

  // Where the return time stands, and what this viewer can do about it
  // (docs/copy-en.md 30.4f): the agreed time, and a pending proposal beside it.
  const at = (iso: string) => <DueAt iso={iso} zone />;
  const proposalLine = (iso: string, isNew: boolean) => {
    const date = at(iso);
    if (due.proposalBy === "me") return isNew ? t.rich("New time proposed by you: {date}", { date }) : t.rich("Proposed by you: {date}", { date });
    if (due.proposalBy === "other" && name !== null) {
      const who = <bdi>{name}</bdi>;
      return isNew ? t.rich("New time proposed by {name}: {date}", { name: who, date }) : t.rich("Proposed by {name}: {date}", { name: who, date });
    }
    return isNew
      ? t.rich("New time proposed by a deleted account: {date}", { date })
      : t.rich("Proposed by a deleted account: {date}", { date });
  };
  const dueLine =
    agreedAt !== null
      ? t.rich("Agreed return time: {date}", { date: at(agreedAt) })
      : proposalAt !== null
        ? proposalLine(proposalAt, false)
        : t("Return time not agreed yet");
  const newLine = agreedAt !== null && proposalAt !== null ? proposalLine(proposalAt, true) : null;
  const notes: string[] = [];
  if (agreedAt === null && proposalAt === null) notes.push(t("Propose a return time. The other person can accept it or suggest another one."));
  if (agreedPassed) {
    if (status === "handed_off") notes.push(t("The return time has passed."));
    // The lender reads this next to "Mark as handed off".
    else if (!lender) notes.push(t(DUE_PASSED_HANDOFF));
  }
  if (proposalAt !== null) {
    if (proposalPassed) notes.push(t(DUE_PROPOSAL_PASSED));
    else if (due.proposalBy !== "me") notes.push(t("Waiting for your answer"));
    // Hidden when the other account was deleted: nobody is left to wait for.
    else if (name !== null) notes.push(t("Waiting for {name}.", { name }));
  }

  const confirmBody = (c: Confirm) => {
    if (c === "approve") return t("Propose a return time. The borrower can accept it or suggest another one in the messages.");
    if (c === "decline") {
      return name !== null ? t("{name} will see that you said no.", { name }) : t("The request will be marked as declined.");
    }
    if (c === "handed_off") {
      return name !== null
        ? t("Do this once {name} has the item. When it comes back, check it under Out on loan.", { name })
        : t("Do this once the item has been handed over. When it comes back, check it under Out on loan.");
    }
    if (c === "cancel") {
      return name !== null
        ? t("{name} will see that the loan was cancelled, and your item is free again.", { name })
        : t("The loan will be cancelled, and your item is free again.");
    }
    return status === "approved"
      ? t("The lender already approved it. Cancelling frees the item for the next person.")
      : t("The lender will see that you cancelled it.");
  };

  return (
    <section aria-labelledby={`loan-${loan.loanId}`} className="space-y-3">
      <Card>
        <CardHeader>
          <Badge variant={LOAN_OPEN.includes(status) ? "default" : "secondary"} className="w-fit">
            {t(LOAN_STATUS_LABEL[status])}
          </Badge>
          <CardTitle className="text-base font-bold">
            <h2 id={`loan-${loan.loanId}`} ref={focusRef} tabIndex={-1} className="outline-none">
              {title}
            </h2>
          </CardTitle>
          <CardDescription>
            {t.rich("Requested {date}", { date: <LocalDay iso={loan.requestedAt} /> })} · {t("Damage price: {price}", { price: loan.damage })}
          </CardDescription>
        </CardHeader>
        {(timed || hint) && (
          <CardContent className="space-y-3">
            {timed && (
              <div role="group" aria-labelledby={`due-line-${loan.loanId}`} className="space-y-3 rounded-lg border border-border bg-muted p-3">
                <div className="space-y-1">
                  <p id={`due-line-${loan.loanId}`} className="font-bold">
                    {dueLine}
                  </p>
                  {newLine && <p className="font-bold">{newLine}</p>}
                  {notes.map((n) => (
                    <p key={n} className="text-sm">
                      {n}
                    </p>
                  ))}
                </div>
                {proposing ? (
                  <div className="space-y-3">
                    <ReturnTimeField
                      id={`due-${loan.loanId}`}
                      value={draft}
                      onChange={setDraft}
                      error={draftError ? t(draftError) : undefined}
                      label={t("New return time")}
                      disabled={pending}
                    />
                    {agreedAt !== null && <p className="text-sm">{t("The agreed time stays until the other person accepts the new one.")}</p>}
                    <div className="flex flex-wrap gap-2">
                      <Button disabled={pending} onClick={sendProposal}>
                        {t("Send proposal")}
                      </Button>
                      <Button variant="outline" disabled={pending} onClick={() => setProposing(false)}>
                        {t("Go back")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {canAccept && (
                      <Button disabled={pending} onClick={accept}>
                        {agreedAt !== null ? t("Accept the new time") : t("Accept this time")}
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      disabled={pending}
                      onClick={() => {
                        startDraft();
                        setProposing(true);
                      }}
                    >
                      {proposalAt !== null && due.proposalBy === "me"
                        ? t("Change your proposal")
                        : agreedAt !== null || proposalAt !== null
                          ? t("Suggest another time")
                          : t("Propose a return time")}
                    </Button>
                  </div>
                )}
              </div>
            )}
            {hint && <p className="text-sm">{hint}</p>}
          </CardContent>
        )}
        {open && status !== "handed_off" && (
          <CardFooter className="flex-wrap gap-2">
            {lender && status === "requested" && (
              <>
                <Button
                  disabled={pending}
                  onClick={() => {
                    startDraft();
                    setConfirm("approve");
                  }}
                >
                  {t("Approve")}
                </Button>
                <Button variant="outline" disabled={pending} onClick={() => setConfirm("decline")}>
                  {t("Decline")}
                </Button>
              </>
            )}
            {lender && status === "approved" && (
              <>
                <Button
                  disabled={pending || handoffWhy !== null}
                  aria-describedby={handoffWhy ? `handoff-why-${loan.loanId}` : undefined}
                  onClick={() => setConfirm("handed_off")}
                >
                  {t("Mark as handed off")}
                </Button>
                <Button variant="outline" disabled={pending} onClick={() => setConfirm("cancel")}>
                  {t("Cancel loan")}
                </Button>
                {handoffWhy && (
                  <p id={`handoff-why-${loan.loanId}`} className="basis-full text-sm font-bold">
                    {handoffWhy}
                  </p>
                )}
              </>
            )}
            {!lender && (
              <Button variant="outline" disabled={pending} onClick={() => setConfirm("withdraw")}>
                {t("Cancel request")}
              </Button>
            )}
          </CardFooter>
        )}
      </Card>
      <p role="status" aria-live="polite" className={notice ? NOTICE : "sr-only"}>
        {notice}
      </p>

      <AlertDialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm === "approve"
                ? t("Approve this request?")
                : confirm === "decline"
                  ? t("Decline this request?")
                  : confirm === "handed_off"
                    ? t("Mark as handed off?")
                    : confirm === "cancel"
                      ? t("Cancel this loan?")
                      : t("Cancel your request?")}
            </AlertDialogTitle>
            <AlertDialogDescription>{confirm && confirmBody(confirm)}</AlertDialogDescription>
            {/* What approving shares (supabase/23: the meeting address goes to the borrower at approval). */}
            {confirm === "approve" && loan.meetingAddress !== undefined && (
              <p className="text-sm">
                {loan.meetingAddress !== null
                  ? t("Approving shares your meeting address with {name}: {address}", { name: loan.other?.name ?? "", address: loan.meetingAddress })
                  : t("You haven't set a meeting place yet. You can agree one in messages.")}
              </p>
            )}
          </AlertDialogHeader>
          {confirm === "approve" && (
            <ReturnTimeField
              id={`approve-due-${loan.loanId}`}
              value={draft}
              onChange={setDraft}
              error={draftError ? t(draftError) : undefined}
            />
          )}
          {confirm === "handed_off" && agreedAt !== null && (
            <p className="font-bold">{t.rich("Agreed return time: {date}", { date: <DueAt iso={agreedAt} zone /> })}</p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Go back")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                if (confirm === "approve") {
                  setDraftTried(true);
                  // Missing, passed or too far: stay open and say so.
                  if (returnTimeError(draft)) return e.preventDefault();
                  answer(
                    "approve",
                    name !== null ? t("Approved. You can now message {name} about the handoff.", { name }) : t("Approved."),
                    draft,
                  );
                } else if (confirm === "decline") answer("decline", t("Request declined."));
                else if (confirm === "handed_off") answer("handed_off", t("Marked as handed off."));
                else if (confirm === "cancel") answer("cancel", t("Loan cancelled."));
                else if (confirm === "withdraw") run(() => cancelMyRequest(loan.loanId, t.locale), t("Request cancelled."));
              }}
            >
              {confirm === "approve"
                ? t("Approve")
                : confirm === "decline"
                  ? t("Decline")
                  : confirm === "handed_off"
                    ? t("Mark as handed off")
                    : confirm === "cancel"
                      ? t("Cancel loan")
                      : t("Cancel request")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

/** /messages, lender side: queue offers on the caller's items that nobody answered yet (skip_offer, supabase/14). */
export function WaitingOffers({ offers }: { offers: WaitingOffer[] }) {
  const t = useT();
  const { notice, pending, run, focusRef } = useRun();
  const [skipping, setSkipping] = useState<WaitingOffer | null>(null);

  return (
    <section aria-labelledby="waiting-offers" className="space-y-4">
      <h2 id="waiting-offers" ref={focusRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        {t("Queue offers on your items")}
      </h2>
      <p role="status" aria-live="polite" className={notice ? NOTICE : "sr-only"}>
        {notice}
      </p>
      {offers.length === 0 ? (
        <p className="font-medium">{t("No offers waiting right now.")}</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {offers.map((o) => (
            <li key={o.entryId}>
              <Card>
                <CardHeader>
                  <Badge variant="secondary" className="w-fit">{t("Offered")}</Badge>
                  <CardTitle className="text-base font-bold">
                    {o.personName !== null
                      ? t("{item} is offered to {name}, next in line.", { item: o.itemTitle, name: o.personName })
                      : t("{item} is offered to a deleted account, next in line.", { item: o.itemTitle })}
                  </CardTitle>
                  {o.offeredAt && (
                    <CardDescription>{t.rich("Offered {date}", { date: <LocalDay iso={o.offeredAt} /> })}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{t("If they don't answer, you can skip them and offer it to the next person.")}</p>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" disabled={pending} onClick={() => setSkipping(o)}>
                    {t("Skip")}
                  </Button>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={skipping !== null} onOpenChange={(o) => !o && setSkipping(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Skip this offer?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {skipping?.personName != null
                ? t("{name} loses this turn, and the next person in line gets the offer.", { name: skipping.personName })
                : t("This turn is skipped, and the next person in line gets the offer.")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Go back")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const s = skipping;
                if (s) run(() => skipOffer(s.entryId, t.locale), t("Skipped. The next person in line gets the offer."));
              }}
            >
              {t("Skip")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
