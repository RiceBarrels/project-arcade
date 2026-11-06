"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Copy, MapPin } from "lucide-react";
import { requestItem } from "@/components/borrowing/actions";
import { REQUEST_ERROR } from "@/components/borrowing/shared";
import { PlaceDataCredit } from "@/components/place-data-credit";
import { DueAt, returnTimeError, ReturnTimeField } from "@/components/request-form";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { formatTimeLeft } from "@/lib/domain";
import { cardView } from "@/lib/cards";
import { setCardUi } from "@/lib/messages/store";
import { useRowTabIndex } from "../row-focus";
import {
  DELETED_ACCOUNT,
  type CardButton,
  type CardButtonName,
  type CardLoan,
  type CardOffer,
  type CardToolName,
  type CardView,
  type LoanCard,
  type MeetingInfo,
  type Person,
  type SendState,
} from "../types";
import { CardFrame } from "./card-frame";
import { ApproveDialog, ClaimDialog, ConfirmDialog, ReturnCheckDialog, ShareDialog } from "./card-dialogs";
import { useCardRun } from "./card-run";
import {
  buttonLabel,
  cardTitle,
  confirmCopy,
  DAMAGE,
  DAMAGE_NOTE_LABEL,
  DAMAGE_PRICE,
  DAMAGE_SETTLE,
  DERIVED,
  DISABLED,
  GOT_IT_DAMAGE,
  GOT_IT_NO_CHARGE,
  GOT_IT_PENDING,
  NO_PLACE_YET,
  OFFER_UNANSWERED,
  PICK_UP,
  RETURN_LINE,
  toolLabel,
  UNDO_UNTIL,
  WAITING,
} from "./copy";

/** Under this the queue offer's countdown says "Last call" (section 10). */
const LAST_CALL_MS = 6 * 3_600_000;

type Opened = CardButtonName | CardToolName | null;

/**
 * One loan card in a chat (plan 1.2-1.5, 4.8), for whichever kind: what
 * lib/cards.ts says this viewer sees (codes), in words from copy.ts. Its
 * title and facts; while it is open and its loan is still at its stage, the
 * viewer's buttons (a disabled one stays focusable, aria-disabled, with its
 * reason written under the buttons), the tools, and the dialog or the inline
 * time picker a button asks for; once locked, the outcome line.
 */
export function ChatCard({
  card,
  me,
  other,
  loan,
  offer,
  meeting,
  now,
  state,
}: {
  card: LoanCard;
  me: Person;
  other: Person | null;
  loan: CardLoan | null;
  offer: CardOffer | null;
  meeting: MeetingInfo | null;
  now: number;
  /** The chat's send state: "unavailable" for a borrower means the lender blocked them (the undo then cancels). */
  state: SendState;
}) {
  const t = useT();
  const view = cardView(card, { loan, offer, meeting, viewerId: me.id, now });
  const { ui, run, runner, clearError } = useCardRun(card);
  const outcomeRef = useRef<HTMLParagraphElement>(null);
  const [opened, setOpened] = useState<Opened>(null);

  const name = other ? <bdi dir="auto">{other.display_name}</bdi> : t(DELETED_ACCOUNT);
  const item = <bdi dir="auto">{card.item_title}</bdi>;
  const currency = loan?.item_currency ?? offer?.item?.currency ?? undefined;
  const price = loan ? t.money(loan.damage_price, currency) : offer?.item ? t.money(offer.item.damage_price, currency) : "";
  const waived = loan?.damage_waived ?? offer?.item?.damage_waived ?? false;
  const title = t.rich(cardTitle(card.kind, view.role, view.fromMe, view.otherGone), {
    name,
    item,
    title: item,
    date: card.due_at ? <DueAt iso={card.due_at} zone /> : "",
  });

  // A lock that happened from an inline answer (the time picker): focus goes to the outcome line.
  const focusOutcome = useRef(false);
  useEffect(() => {
    if (card.outcome && focusOutcome.current) {
      focusOutcome.current = false;
      outcomeRef.current?.focus();
    }
  }, [card.outcome]);

  async function act(name: CardButtonName | CardToolName, action: Parameters<typeof run>[1], extra?: { dueAt?: string; note?: string }) {
    const ok = await run(name, action, extra);
    if (ok) setOpened(null);
    return ok;
  }

  const open = (which: Opened) => {
    clearError();
    setOpened(which);
  };
  const dialog = (which: CardButtonName | CardToolName) => ({
    open: opened === which,
    onOpenChange: (o: boolean) => (o ? open(which) : setOpened(null)),
    pending: ui.pending === which,
    error: opened === which ? ui.error : null,
  });

  const facts = <CardFacts card={card} view={view} loan={loan} meeting={meeting} now={now} name={name} price={price} waived={waived} />;
  const footer =
    view.live && card.outcome === null ? (
      <CardControls
        view={view}
        loan={loan}
        meeting={meeting}
        name={name}
        item={item}
        opened={opened}
        pending={ui.pending}
        error={opened === null ? ui.error : null}
        onButton={(b) => {
          if (b.confirm === "none") return void act(b.name, b.name as Parameters<typeof run>[1]);
          open(b.name);
        }}
        onTool={(tool) => {
          if (tool === "copy_address") return;
          open(tool);
        }}
        onPick={(which, dueAt) => {
          if (which !== "propose_time") focusOutcome.current = true;
          return act(which, which, { dueAt });
        }}
        onCancelPick={() => setOpened(null)}
      />
    ) : null;

  const blockedUndo = view.role === "borrower" && state === "unavailable";
  const damageWait = view.disabled.find((d) => d.name === "check_damaged");
  const damageReason = damageWait
    ? t.rich(DISABLED[damageWait.reason], { name, date: damageWait.until ? <DueAt iso={damageWait.until} zone /> : "" })
    : null;

  return (
    <>
      <CardFrame card={card} view={view} title={title} name={name} footer={footer} outcomeRef={outcomeRef}>
        {facts}
      </CardFrame>
      {view.live && (
        <>
          {view.actions.map((b) => {
            const copy = b.confirm === "confirm" ? confirmCopy(b.name, view.role, blockedUndo) : null;
            if (!copy) return null;
            const handoff = view.handoff && view.handoff.ok ? view.handoff : null;
            return (
              <ConfirmDialog
                key={b.name}
                {...dialog(b.name)}
                outcomeRef={outcomeRef}
                title={t.rich(copy.title, { item, name })}
                confirm={copy.confirm}
                back={copy.back}
                onConfirm={() => void act(b.name, b.name as Parameters<typeof run>[1], b.name === "got_it" && handoff ? { dueAt: handoff.send } : undefined)}
              >
                {copy.body.map((line) => (
                  <p key={line}>{t.rich(line, { item, name, date: handoff ? <DueAt iso={handoff.send} zone /> : "" })}</p>
                ))}
                {b.name === "got_it" && handoff?.pending && <p>{t.rich(GOT_IT_PENDING, { name, date: <DueAt iso={handoff.pending} zone /> })}</p>}
                {b.name === "got_it" && <p>{waived ? t(GOT_IT_NO_CHARGE) : t(GOT_IT_DAMAGE, { amount: price })}</p>}
                {b.name === "hand_over" && handoff && (
                  <p className="font-bold text-foreground">{t.rich(RETURN_LINE.agreed, { date: <DueAt iso={handoff.send} zone /> })}</p>
                )}
              </ConfirmDialog>
            );
          })}
          {view.actions.some((b) => b.confirm === "approve_sheet") && (
            <ApproveDialog {...dialog("approve")} outcomeRef={outcomeRef} name={name} shares={meeting?.acceptShares ?? null} onApprove={(dueAt) => void act("approve", "approve", { dueAt })} />
          )}
          {view.actions.some((b) => b.confirm === "return_check") && (
            <ReturnCheckDialog
              {...dialog("check_return")} outcomeRef={outcomeRef}
              start="choose"
              item={item}
              name={name}
              amount={price}
              waived={waived}
              damageReason={damageReason}
              onDone={(result, note) => void act("check_return", result === "ok" ? "check_ok" : "check_damaged", result === "ok" ? undefined : { note })}
            />
          )}
          {view.actions.some((b) => b.confirm === "damage_note") && (
            <ReturnCheckDialog
              {...dialog("check_damaged")} outcomeRef={outcomeRef}
              start="damaged"
              item={item}
              name={name}
              amount={price}
              waived={waived}
              damageReason={null}
              onDone={(_, note) => void act("check_damaged", "check_damaged", { note })}
            />
          )}
          {view.tools.includes("share_address") && (
            <ShareDialog {...dialog("share_address")} outcomeRef={outcomeRef} name={name} address={meeting?.shareAddress ?? null} onShare={() => void act("share_address", "share_address")} />
          )}
          {view.actions.some((b) => b.confirm === "claim_sheet") && offer?.item && (
            <ClaimDialog
              {...dialog("claim")} outcomeRef={outcomeRef}
              title={item}
              price={price}
              waived={waived}
              onClaim={async () => {
                if (!runner || ui.pending) return;
                setCardUi(card.id, { pending: "claim", error: null });
                const res = runner.preview
                  ? ({ ok: false, error: "Preview only: nothing was sent or saved yet." } as const)
                  : await requestItem(
                      {
                        itemId: offer.item!.id,
                        mode: "request",
                        ackDamage: true,
                        ackSafety: true,
                        adult: true,
                        damagePrice: offer.item!.damage_price,
                        damageWaived: offer.item!.damage_waived,
                      },
                      t.locale,
                    ).catch(() => ({ ok: false as const, error: REQUEST_ERROR }));
                setCardUi(card.id, { pending: null, error: res.ok ? null : res.error });
                if (res.ok) {
                  focusOutcome.current = true;
                  setOpened(null);
                  runner.refresh();
                }
              }}
            />
          )}
        </>
      )}
    </>
  );
}

/** What the card says besides its title: the price, the return time, the address, a countdown, a damage note. */
function CardFacts({
  card,
  view,
  loan,
  meeting,
  now,
  name,
  price,
  waived,
}: {
  card: LoanCard;
  view: CardView;
  loan: CardLoan | null;
  meeting: MeetingInfo | null;
  now: number;
  name: React.ReactNode;
  price: string;
  waived: boolean;
}) {
  const t = useT();
  const tabIndex = useRowTabIndex();
  const lines: React.ReactNode[] = [];
  if (card.kind === "request" && loan) {
    lines.push(<p key="price">{waived ? t(DAMAGE.none) : t(view.role === "lender" ? DAMAGE.lender : DAMAGE.borrower, { amount: price })}</p>);
  }
  if (view.live && card.kind === "approved" && view.role === "borrower") lines.push(<p key="pick">{t.rich(PICK_UP, { name })}</p>);
  if (view.live && (card.kind === "approved" || card.kind === "out")) {
    const r = view.returnTime;
    const date = r ? <DueAt iso={r.at} zone /> : null;
    lines.push(
      <p key="return" className="font-semibold">
        {!r
          ? t(RETURN_LINE.none)
          : r.state === "agreed"
            ? t.rich(RETURN_LINE.agreed, { date })
            : r.state === "proposed"
              ? t.rich(RETURN_LINE.proposed, { date })
              : card.kind === "approved"
                ? t(RETURN_LINE.passedApproved)
                : t(RETURN_LINE.passedOut)}
      </p>,
    );
  }
  if (view.showAddress) {
    lines.push(
      meeting?.address ? (
        <div key="place" className="flex flex-col gap-1">
          <p className="flex items-center gap-2 font-bold">
            <MapPin aria-hidden className="size-4 shrink-0" />
            {t("Meeting place")}
          </p>
          <p dir="auto" className="text-base font-medium break-words select-all ltr:text-left rtl:text-right">
            {meeting.address}
          </p>
          <PlaceDataCredit tabIndex={tabIndex} />
        </div>
      ) : (
        <p key="place">{t(NO_PLACE_YET)}</p>
      ),
    );
  }
  if (view.undoUntil) lines.push(<p key="undo">{t.rich(UNDO_UNTIL, { date: <DueAt iso={view.undoUntil} zone /> })}</p>);
  if (view.live && card.kind === "queue_offer" && view.role === "waiter" && view.offerEndsAt && !view.derived) {
    const left = Date.parse(view.offerEndsAt) - now;
    const text = formatTimeLeft(left, t);
    lines.push(
      <p key="left" className="font-semibold">
        {left < LAST_CALL_MS ? t("Last call: {left} left to respond.", { left: text }) : t("Respond within {left} to keep your spot.", { left: text })}
      </p>,
    );
  }
  if (card.outcome === "damaged" && loan) {
    if (loan.damage_note) {
      lines.push(
        <div key="note">
          <p className="text-xs font-semibold text-muted-foreground">{t(DAMAGE_NOTE_LABEL)}</p>
          <p dir="auto" className="whitespace-pre-wrap break-words">
            {loan.damage_note}
          </p>
        </div>,
      );
    }
    lines.push(<p key="dprice">{waived ? t(DAMAGE.none) : t(DAMAGE_PRICE, { price })}</p>);
    if (!waived) lines.push(<p key="settle">{t(DAMAGE_SETTLE)}</p>);
  }
  return lines.length ? <>{lines}</> : null;
}

/** The open card's footer: whom it waits for, why something can't happen yet, the buttons and tools, the time picker. */
function CardControls({
  view,
  loan,
  meeting,
  name,
  item,
  opened,
  pending,
  error,
  onButton,
  onTool,
  onPick,
  onCancelPick,
}: {
  view: CardView;
  loan: CardLoan | null;
  meeting: MeetingInfo | null;
  name: React.ReactNode;
  item: React.ReactNode;
  opened: Opened;
  pending: CardButtonName | CardToolName | null;
  error: string | null;
  onButton: (b: CardButton) => void;
  onTool: (tool: CardToolName) => void;
  onPick: (which: "counter" | "change" | "propose_time", dueAt: string) => Promise<boolean>;
  onCancelPick: () => void;
}) {
  const t = useT();
  const id = useId();
  const tabIndex = useRowTabIndex();
  const [said, setSaid] = useState<{ text: string; error: boolean } | null>(null);
  // The owner's line: once the 48 hours are over (it is their move then), it says so.
  const waiting =
    view.waitingFor === "claim" && view.role === "owner" && view.needsYou
      ? OFFER_UNANSWERED
      : view.waitingFor
        ? WAITING[view.waitingFor]
        : null;
  const visible = view.disabled.filter((d) => view.actions.some((a) => a.name === d.name));
  const derivedShown = view.derived && !visible.some((d) => d.reason === view.derived) ? view.derived : null;
  const agreed = !!loan?.due_at && Date.parse(loan.due_at) > 0;
  const picking = opened === "counter" || opened === "change" || opened === "propose_time" ? opened : null;

  async function copy() {
    if (!meeting?.address) return;
    try {
      await navigator.clipboard.writeText(meeting.address);
      setSaid({ text: t("Address copied"), error: false });
    } catch {
      setSaid({ text: t("Couldn't copy. Select the address and copy it yourself."), error: true });
    }
  }

  return (
    <>
      {waiting && <p className="text-sm font-medium">{t.rich(waiting, { name, item })}</p>}
      {derivedShown && <p className="text-sm font-medium">{t(DERIVED[derivedShown])}</p>}
      {view.actions.length > 0 && !picking && (
        <div className="flex flex-wrap gap-2">
          {view.actions.map((b) => {
            const off = view.disabled.find((d) => d.name === b.name);
            return (
              <Button
                key={b.name}
                type="button"
                variant={b.primary ? "default" : "outline"}
                tabIndex={tabIndex}
                aria-disabled={off ? true : undefined}
                aria-describedby={off ? `${id}-${b.name}` : undefined}
                aria-busy={pending === b.name || undefined}
                className="aria-disabled:opacity-50"
                onClick={() => {
                  if (off || pending) return;
                  onButton(b);
                }}
              >
                {t(buttonLabel(b.name, view.role, agreed))}
              </Button>
            );
          })}
        </div>
      )}
      {visible.map((d) => (
        <p key={d.name} id={`${id}-${d.name}`} className="text-sm font-medium">
          {t.rich(DISABLED[d.reason], { name, date: d.until ? <DueAt iso={d.until} zone /> : "" })}
        </p>
      ))}
      {view.tools.length > 0 && !picking && (
        <div className="flex flex-wrap gap-2">
          {view.tools.map((tool) => (
            <Button
              key={tool}
              type="button"
              variant="ghost"
              size="sm"
              tabIndex={tabIndex}
              aria-busy={pending === tool || undefined}
              onClick={() => (tool === "copy_address" ? void copy() : onTool(tool))}
            >
              {tool === "copy_address" && <Copy aria-hidden />}
              {t(toolLabel(tool, !!meeting?.listingAddressChanged))}
            </Button>
          ))}
        </div>
      )}
      {picking && <TimePicker key={picking} agreed={agreed} pending={pending === picking} error={error} onSend={(dueAt) => onPick(picking, dueAt)} onCancel={onCancelPick} />}
      {said?.error && (
        <p role="alert" className="text-sm font-bold text-destructive">
          {said.text}
        </p>
      )}
      <p role="status" className="text-sm empty:hidden">
        {said && !said.error ? said.text : ""}
      </p>
      {error && !picking && (
        <p role="alert" className="text-sm font-bold text-destructive">
          {t(error)}
        </p>
      )}
    </>
  );
}

/** The inline return-time picker (Suggest another time, Change your proposal, Propose a return time): sending it is the confirmation. */
function TimePicker({
  agreed,
  pending,
  error,
  onSend,
  onCancel,
}: {
  agreed: boolean;
  pending: boolean;
  error: string | null;
  onSend: (dueAt: string) => Promise<boolean>;
  onCancel: () => void;
}) {
  const t = useT();
  const id = useId();
  const [draft, setDraft] = useState("");
  const [tried, setTried] = useState(false);
  const draftError = tried ? returnTimeError(draft) : null;
  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (pending || returnTimeError(draft)) return;
        void onSend(draft);
      }}
    >
      <ReturnTimeField id={`${id}-due`} label={t("New return time")} value={draft} onChange={setDraft} error={draftError ? t(draftError) : undefined} />
      {agreed && <p className="text-sm">{t("The agreed time stays until the other person accepts the new one.")}</p>}
      {error && (
        <p role="alert" className="text-sm font-bold text-destructive">
          {t(error)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" aria-busy={pending || undefined}>
          {t("Send proposal")}
        </Button>
        <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
          {t("Go back")}
        </Button>
      </div>
    </form>
  );
}
