"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { requestItem, updateQueueEntry, type ActionResult } from "@/components/borrowing/actions";
import { DAMAGE_PRICE_CHANGED, QUEUE_ERROR } from "@/components/borrowing/shared";
import { Clock, X } from "lucide-react";
import type { QueueCopy } from "@/components/last-seen/queue-copy";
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
import { CheckField } from "@/components/check-field";
import { CategoryArtwork, EmptyQueueIllustration } from "@/components/illustrations";
import { useRouter, useT } from "@/i18n/client";
import type { Translator } from "@/i18n/core";
import { Link } from "@/i18n/link";
import {
  LAST_CALL_HOURS,
  RESPONSE_WINDOW_HOURS,
  damageLabel,
  formatTimeLeft,
  type Item,
  type QueueStatus,
  WRITES_ENABLED,
} from "@/lib/domain";

export interface QueueRow {
  entryId: string;
  item: Item;
  status: QueueStatus;
  position: number | null; // 1-based place in the item's line
  lineLength: number;
  msLeft: number | null; // offer window remaining (status "offered" only)
  claimed: boolean; // offer claimed: the loan request is with the lender
}

// Queue order is per item, first come first served (queue_entries.created_at),
// so there's no manual reordering. Claim sends the loan request (requestItem);
// pass and leave cancel the entry, dismiss deletes an expired one
// (updateQueueEntry). With WRITES_ENABLED off they show a preview notice and
// leave the row in place.
export function QueueList({ initial }: { initial: QueueRow[] }) {
  const t = useT();
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  // Fresh rows from the server (router.refresh(), a new offer) replace the local ones.
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setRows(initial);
  }
  const [notice, setNotice] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [pending, startTransition] = useTransition();

  // The row (or the button that was pressed) changes or disappears, so announce
  // through an always-mounted live region and park focus on the list heading.
  const act = (run: () => Promise<ActionResult>, onDone: () => void, message: string) => {
    if (pending) return;
    if (!WRITES_ENABLED) {
      setNotice(t("Preview only: nothing was sent or saved yet."));
      headingRef.current?.focus();
      return;
    }
    startTransition(async () => {
      const res = await run().catch(() => ({ ok: false as const, error: QUEUE_ERROR }));
      if (res.ok) {
        onDone();
        setNotice(message);
      } else {
        setNotice(t(res.error));
        // The owner changed the damage price: load the new one (the offer card asks again).
        if (res.error === DAMAGE_PRICE_CHANGED) router.refresh();
      }
      headingRef.current?.focus();
    });
  };
  const drop = (id: string, action: "pass" | "leave" | "dismiss", message: string) =>
    act(() => updateQueueEntry(id, action, t.locale), () => setRows((r) => r.filter((x) => x.entryId !== id)), message);
  const claim = (row: QueueRow, message: string) =>
    act(
      () =>
        requestItem(
          {
            itemId: row.item.id,
            mode: "request",
            ackDamage: true,
            ackSafety: true,
            adult: true,
            // The damage price the offer card showed: refused if the owner has changed it since.
            damagePrice: Number(row.item.damage_price),
            damageWaived: row.item.damage_waived,
          },
          t.locale,
        ),
      () => setRows((r) => r.map((x) => (x.entryId === row.entryId ? { ...x, claimed: true } : x))),
      message,
    );

  return (
    <div className="space-y-4">
      <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold outline-none">
        {t.plural(rows.length, "{count} item in your queue", "{count} items in your queue")}
      </h2>
      <p role="status" aria-live="polite" className={notice ? "rounded-lg bg-secondary p-3 font-bold text-secondary-foreground" : "sr-only"}>
        {notice}
      </p>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <EmptyQueueIllustration className="h-auto w-full max-w-64" />
          <p className="font-bold">
            {t.rich("Your queue is empty. <link>Go find something good.</link>", {
              link: (c) => (
                <Link href="/" className="inline-flex items-center underline underline-offset-4">
                  {c}
                </Link>
              ),
            })}
          </p>
        </div>
      ) : (
        <ol className="space-y-4">
          {rows.map((row) => (
            <li key={row.entryId}>
              {row.claimed ? (
                <div className="flex flex-wrap items-center gap-4 rounded-lg bg-secondary p-4 text-secondary-foreground">
                  <Thumb item={row.item} />
                  <p className="min-w-0 flex-1 font-bold">
                    {t("Claimed: {title}. The lender will be in touch about the handoff.", { title: row.item.title })}
                  </p>
                </div>
              ) : row.status === "offered" && row.msLeft !== null && row.msLeft > 0 ? (
                <OfferCard
                  // A new damage price remounts the card, so its confirmations start unticked again.
                  key={`${row.item.damage_price}|${row.item.damage_waived}`}
                  row={row}
                  onClaim={() =>
                    claim(row, t("Claimed: {title}. The lender will be in touch about the handoff.", { title: row.item.title }))
                  }
                  onPass={() =>
                    drop(row.entryId, "pass", t("You passed on {title}. It moves to the next person in line.", { title: row.item.title }))
                  }
                />
              ) : row.status === "expired" || row.status === "offered" ? (
                <div className="flex flex-wrap items-center gap-4">
                  <Thumb item={row.item} />
                  <div className="min-w-0 flex-1">
                    <ItemLink item={row.item} />
                    <p className="text-sm">
                      {t("Time's up. This one moved on to the next person in the queue. You can join the queue again later.")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/item/${row.item.id}#request`}>{t("Rejoin")}</Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="outline"
                      aria-label={t("Dismiss {title}", { title: row.item.title })}
                      // Offers aren't expired by a schedule yet (expire_stale_offers is run by
                      // hand), so a lapsed offer may still be "offered": passing clears it.
                      onClick={() =>
                        drop(row.entryId, row.status === "offered" ? "pass" : "dismiss", t("Dismissed {title}.", { title: row.item.title }))
                      }
                    >
                      <X />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  {row.position !== null ? (
                    <div className="text-center" aria-label={t("Number {position} of {total} in line", { position: row.position, total: row.lineLength })}>
                      <div className="text-3xl font-bold leading-none" aria-hidden>#{row.position}</div>
                      <div className="text-xs font-bold" aria-hidden>{t("of {total}", { total: row.lineLength })}</div>
                    </div>
                  ) : (
                    <div className="text-center text-sm font-bold">{t("In line")}</div>
                  )}
                  <Thumb item={row.item} />
                  <div className="min-w-0 flex-1">
                    <ItemLink item={row.item} />
                    <p className="text-sm">{waitingText(row, t)}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    aria-label={t("Leave the queue for {title}", { title: row.item.title })}
                    onClick={() => drop(row.entryId, "leave", t("You left the queue for {title}.", { title: row.item.title }))}
                  >
                    <X />
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      <WhyFortyEight t={t} />
    </div>
  );
}

function WhyFortyEight({ t }: { t: Translator }) {
  return (
    <p className="text-sm">
      {t.rich(
        "<strong>Why 48 hours?</strong> So items don't sit idle while people are away from their phones. When it's your turn you have 48 hours to respond. Miss it and the item passes to the next person; you can join the queue again later.",
        { strong: (c) => <strong>{c}</strong> },
      )}
    </p>
  );
}

/**
 * My queue's last-seen copy (components/last-seen/queue.tsx): the list as it was, from the stages and
 * titles kept on the device. Same rows at the same size; what isn't kept (the place in line, the line's
 * length, the time left, the damage price) keeps its space hidden, and every control is disabled.
 */
export function QueueListCopy({ rows }: { rows: QueueCopy["rows"] }) {
  const t = useT();
  const hidden = (text: ReactNode) => (
    <span className="invisible" aria-hidden>
      {text}
    </span>
  );
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">{t.plural(rows.length, "{count} item in your queue", "{count} items in your queue")}</h2>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <EmptyQueueIllustration className="h-auto w-full max-w-64" />
          <p className="font-bold">{t.rich("Your queue is empty. <link>Go find something good.</link>", { link: (c) => <span className="underline underline-offset-4">{c}</span> })}</p>
        </div>
      ) : (
        <ol className="space-y-4">
          {rows.map((row, i) => (
            <li key={i}>
              {row.stage === "claimed" ? (
                <div className="flex flex-wrap items-center gap-4 rounded-lg bg-secondary p-4 text-secondary-foreground">
                  <Thumb item={row} />
                  <p className="min-w-0 flex-1 font-bold">
                    {t("Claimed: {title}. The lender will be in touch about the handoff.", { title: row.title })}
                  </p>
                </div>
              ) : row.stage === "offered" ? (
                <div className="space-y-3 rounded-lg bg-accent p-4 text-accent-foreground">
                  <p className="flex items-center gap-2 text-sm font-bold">{hidden(<><Clock className="size-4" aria-hidden /> {t("You're up next! #1 of {total}", { total: 1 })}</>)}</p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Thumb item={row} />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xl font-bold">
                        {t("Your turn: {title}.", { title: row.title })}{" "}
                        {hidden(t("Respond within {left} to keep your spot.", { left: formatTimeLeft(RESPONSE_WINDOW_HOURS * 3_600_000, t) }))}
                      </p>
                      <p className="text-sm font-medium">{hidden(t("Damage price: {price}", { price: "\u00a0" }))}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" disabled>{t("Claim it")}</Button>
                    <Button variant="outline" disabled>{t("Pass for now")}</Button>
                    <Button variant="ghost" disabled>{t("Open in Messages")}</Button>
                    <Button variant="ghost" disabled>{t("View item")}</Button>
                  </div>
                </div>
              ) : row.stage === "expired" ? (
                <div className="flex flex-wrap items-center gap-4">
                  <Thumb item={row} />
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center font-bold"><bdi>{row.title}</bdi></span>
                    <p className="text-sm">
                      {t("Time's up. This one moved on to the next person in the queue. You can join the queue again later.")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled>{t("Rejoin")}</Button>
                    <Button size="icon" variant="outline" disabled aria-label={t("Dismiss {title}", { title: row.title })}>
                      <X />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-4">
                  <div className="invisible text-center" aria-hidden>
                    <div className="text-3xl font-bold leading-none">#1</div>
                    <div className="text-xs font-bold">{t("of {total}", { total: 1 })}</div>
                  </div>
                  <Thumb item={row} />
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center font-bold"><bdi>{row.title}</bdi></span>
                    <p className="text-sm">{hidden(t("Waiting for your turn."))}</p>
                  </div>
                  <Button size="icon" variant="outline" disabled aria-label={t("Leave the queue for {title}", { title: row.title })}>
                    <X />
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
      <WhyFortyEight t={t} />
    </div>
  );
}

function waitingText(row: QueueRow, t: Translator) {
  if (row.position === null) {
    return row.item.status === "available"
      ? t("Waiting for your turn.")
      : t("On loan. You're in line for when it comes back.");
  }
  const ahead = row.position - 1;
  if (row.item.status === "available") {
    return ahead === 0
      ? t("You're first in line. It's offered to you as soon as the lender confirms.")
      : t.plural(
          ahead,
          "Offered to the person ahead of you. {count} person ahead.",
          "Offered to the person ahead of you. {count} people ahead.",
        );
  }
  return ahead === 0
    ? t("On loan. You're next when it comes back.")
    : t.plural(ahead, "On loan. {count} person ahead of you.", "On loan. {count} people ahead of you.");
}

function Thumb({ item }: { item: Pick<Item, "category"> }) {
  return <CategoryArtwork slug={item.category} className="size-16 shrink-0 rounded-lg p-1" />;
}

function ItemLink({ item }: { item: Item }) {
  return (
    <Link href={`/item/${item.id}`} className="inline-flex items-center font-bold underline-offset-4 hover:underline">
      <bdi>{item.title}</bdi>
    </Link>
  );
}

// Head of the queue: 48h window to claim. Claiming is the borrow request, so the
// same confirmations apply (damage price, safety, 18+) as on the item page.
function OfferCard({ row, onClaim, onPass }: { row: QueueRow; onClaim: () => void; onPass: () => void }) {
  const t = useT();
  const [confirming, setConfirming] = useState(false);
  const [ackDamage, setAckDamage] = useState(false);
  const [ackSafety, setAckSafety] = useState(false);
  const [adult, setAdult] = useState(false);
  const [tried, setTried] = useState(false);
  const [passing, setPassing] = useState(false);

  // Count down from the server's value; tick once a minute after mount.
  const [ms, setMs] = useState(row.msLeft!);
  useEffect(() => {
    const timer = setInterval(() => setMs((v) => v - 60_000), 60_000);
    return () => clearInterval(timer);
  }, []);
  const lastCall = ms < LAST_CALL_HOURS * 3_600_000;
  const left = formatTimeLeft(ms, t);
  const prefix = `ack-${row.entryId}`;

  return (
    <div className={`space-y-3 rounded-lg p-4 ${lastCall ? "bg-destructive text-destructive-foreground" : "bg-accent text-accent-foreground"}`}>
      <p className="flex items-center gap-2 text-sm font-bold">
        <Clock className="size-4" aria-hidden /> {t("You're up next! #1 of {total}", { total: row.lineLength })}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Thumb item={row.item} />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xl font-bold">
            {t("Your turn: {title}.", { title: row.item.title })}{" "}
            {lastCall
              ? t("Last call: {left} left to respond.", { left })
              : t("Respond within {left} to keep your spot.", { left })}
          </p>
          <p className="text-sm font-medium">{t("Damage price: {price}", { price: damageLabel(row.item, t) })}</p>
        </div>
      </div>

      {confirming ? (
        <form
          noValidate
          className="space-y-3 rounded-lg bg-background p-4 text-foreground"
          onSubmit={(e) => {
            e.preventDefault();
            setTried(true);
            if (ackDamage && ackSafety && adult) onClaim();
          }}
        >
          <CheckField
            id={`${prefix}-damage`}
            checked={ackDamage}
            onChange={setAckDamage}
            error={tried && !ackDamage ? t("Please confirm the damage price to send your request.") : undefined}
            helper={t("The site doesn't take or hold any payment.")}
          >
            {row.item.damage_waived
              ? t("I understand the lender has set no charge if this item comes back damaged or lost, and I'll still take good care of it.")
              : t(
                  "I understand that if this item comes back damaged or lost, I'll owe the lender the damage price of {price}, and we'll settle it directly.",
                  { price: damageLabel(row.item, t) },
                )}
          </CheckField>
          <CheckField
            id={`${prefix}-safety`}
            checked={ackSafety}
            onChange={setAckSafety}
            error={tried && !ackSafety ? t("Please confirm to continue.") : undefined}
          >
            {t("I'm responsible for the safety of this item while I have it. I'll check it before use and use it appropriately.")}
          </CheckField>
          <CheckField
            id={`${prefix}-adult`}
            checked={adult}
            onChange={setAdult}
            error={tried && !adult ? t("You need to be 18 or older to borrow.") : undefined}
          >
            {t("I'm 18 or older.")}
          </CheckField>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">{t("Claim it")}</Button>
            <Button type="button" variant="outline" onClick={() => setConfirming(false)}>{t("Back")}</Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setConfirming(true)}>{t("Claim it")}</Button>
          <Button variant="outline" onClick={() => setPassing(true)}>{t("Pass for now")}</Button>
          {/* The offer is also a card in the chat with the owner (the proxy opens the existing chat). */}
          <Button asChild variant="ghost">
            <Link href={`/messages/with/${row.item.owner_id}`}>{t("Open in Messages")}</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href={`/item/${row.item.id}`}>{t("View item")}</Link>
          </Button>
        </div>
      )}
      {/* The same confirm as the offer card's Pass in the chat (plan 1.5, 39.12). */}
      <AlertDialog open={passing} onOpenChange={setPassing}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.rich("Pass on {item}?", { item: <bdi dir="auto">{row.item.title}</bdi> })}</AlertDialogTitle>
            <AlertDialogDescription>{t("It goes to the next person in line. You can join the queue again later.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Go back")}</AlertDialogCancel>
            <AlertDialogAction onClick={onPass}>{t("Pass for now")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
