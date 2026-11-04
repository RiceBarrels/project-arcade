"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { CalendarDays } from "lucide-react";
import { cancelMyRequest, requestItem } from "@/components/borrowing/actions";
import { DAMAGE_PRICE_CHANGED, DUE_FAR, DUE_PASSED_HANDOFF, DUE_PAST, DUE_PROPOSAL_PASSED, DUE_REQUIRED, REQUEST_ERROR, SAVE_ERROR } from "@/components/borrowing/shared";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckField } from "@/components/check-field";
import { FocusStatus } from "@/components/focus-status";
import { useRouter, useT } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { DUE_MAX_DAYS, dueAtProblem, WRITES_ENABLED } from "@/lib/domain";

// Request now (insert into loans, borrower_ack_damage_price) or join the queue
// (insert into queue_entries), via requestItem; "I'm 18 or older" is stored as
// profiles.over_18_confirmed. The borrower doesn't pick a return time: the
// lender proposes one when approving. With WRITES_ENABLED off the form
// validates, then shows a preview notice.
export function RequestForm({
  itemId,
  damagePrice,
  damageWaived,
  currency,
  canRequest,
  isOwner,
  meetingArea = null,
  lenderName = null,
}: {
  itemId: string;
  damagePrice: number;
  damageWaived: boolean;
  currency?: string;
  /** true: request now; false: join the queue */
  canRequest: boolean;
  isOwner: boolean;
  /** The listing's public area label (null without a meeting address), and the lender's name. */
  meetingArea?: string | null;
  lenderName?: string | null;
}) {
  const t = useT();
  const router = useRouter();
  const [ackDamage, setAckDamage] = useState(false);
  const [ackSafety, setAckSafety] = useState(false);
  const [adult, setAdult] = useState(false);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  // An English source string (msg), translated when shown.
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (isOwner) {
    return (
      <p className="rounded-lg border border-border bg-muted p-4 font-bold shadow-sm">
        {t("This is your listing. Borrowers will see the request button here.")}
      </p>
    );
  }

  if (done) {
    return (
      // data-request-sent hides the phone sticky bar (see item page); id keeps #request valid.
      <div id="request" data-request-sent className="scroll-mt-4">
        <FocusStatus className="rounded-lg border border-border bg-secondary p-4 font-bold text-secondary-foreground shadow-sm">
          {!WRITES_ENABLED
            ? t("Preview only: nothing was sent or saved yet.")
            : canRequest
              ? t("Request sent. The lender will get back to you.")
              : t("Added to your queue. You keep your place in line.")}
        </FocusStatus>
      </div>
    );
  }

  const ok = ackDamage && ackSafety && adult;

  return (
    <form
      id="request"
      tabIndex={-1}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        setError("");
        if (!ok || pending) return;
        if (!WRITES_ENABLED) return setDone(true);
        startTransition(async () => {
          const res = await requestItem(
            // The damage price as shown here: the server refuses it if the owner has changed it since.
            { itemId, mode: canRequest ? "request" : "queue", ackDamage, ackSafety, adult, damagePrice, damageWaived },
            t.locale,
          ).catch(() => ({ ok: false as const, error: REQUEST_ERROR }));
          if (res.ok) setDone(true);
          else {
            setError(res.error);
            if (res.error === DAMAGE_PRICE_CHANGED) {
              // Show the new price and ask for the confirmation again.
              setAckDamage(false);
              router.refresh();
            }
          }
        });
      }}
      className="scroll-mt-4 space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm"
      data-item={itemId}
    >
      <CheckField
        id="ack-damage"
        checked={ackDamage}
        onChange={setAckDamage}
        error={tried && !ackDamage ? t("Please confirm the damage price to send your request.") : undefined}
        helper={t("The site doesn't take or hold any payment.")}
      >
        {damageWaived
          ? t("I understand the lender has set no charge if this item comes back damaged or lost, and I'll still take good care of it.")
          : t(
              "I understand that if this item comes back damaged or lost, I'll owe the lender the damage price of {price}, and we'll settle it directly.",
              { price: t.money(damagePrice, currency) },
            )}
      </CheckField>
      <CheckField
        id="ack-safety"
        checked={ackSafety}
        onChange={setAckSafety}
        error={tried && !ackSafety ? t("Please confirm to continue.") : undefined}
        helper={t("The site doesn't inspect or guarantee items. Check it over before it goes out, and again before you use it.")}
      >
        {t("I'm responsible for the safety of this item while I have it. I'll check it before use and use it appropriately.")}
      </CheckField>
      <CheckField
        id="ack-adult"
        checked={adult}
        onChange={setAdult}
        error={tried && !adult ? t("You need to be 18 or older to borrow.") : undefined}
        helper={t("You must be at least 18 to use this site.")}
      >
        {t("I'm 18 or older.")}
      </CheckField>
      {error && <p role="alert" className="text-sm font-bold text-destructive">{t(error)}</p>}
      {meetingArea && lenderName && (
        <p className="text-sm">
          {t("Meeting area: {area}. You get the exact address when {lender} approves.", { area: meetingArea, lender: lenderName })}
        </p>
      )}
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {canRequest ? t("Request to borrow") : t("Join the queue")}
      </Button>
    </form>
  );
}

/**
 * The viewer's own open loan for this item, in place of the form: waiting for
 * the lender, approved (agree the return time and the handoff in Messages),
 * or with them now. The return time itself shows above, for everyone
 * (ExpectedBack). Before the handoff they can cancel (loans_before_update
 * lets the borrower move requested / approved -> cancelled).
 */
export function MyRequest({
  loanId,
  status,
  agreedAt = null,
  proposalAt = null,
  proposalByMe = false,
}: {
  loanId: string;
  status: "requested" | "approved" | "handed_off";
  /** The agreed return time (supabase/18), or null while nothing is agreed. All null before 18 runs. */
  agreedAt?: string | null;
  /** A pending proposal, and whether the viewer (the borrower) made it. */
  proposalAt?: string | null;
  proposalByMe?: boolean;
}) {
  const t = useT();
  const now = useNow();
  // Times count as ahead until the browser knows the time.
  const ahead = (iso: string | null) => iso !== null && (now === null || Date.parse(iso) > now);
  // Agreed and still ahead: only the handoff is left.
  const agreedAhead = ahead(agreedAt);
  const lenderProposed = t(
    "The lender approved your request and proposed a return time. In Messages, accept it or suggest another, and agree a handoff time and place.",
  );
  // Where the return time stands (the card's strings, docs/copy-en.md 30.4f), then a second line.
  const approvedLine =
    agreedAhead
      ? t("Your request is approved and the return time is agreed. In Messages, agree a handoff time and place.")
      : proposalAt !== null && proposalByMe
        ? t.rich("Proposed by you: {date}", { date: <DueAt iso={proposalAt} zone /> })
        : proposalAt !== null
          ? lenderProposed
          : agreedAt !== null
            ? t(DUE_PASSED_HANDOFF)
            : lenderProposed; // nothing known yet (before supabase/18)
  const approvedNote =
    proposalAt === null
      ? null
      : !ahead(proposalAt)
        ? t(DUE_PROPOSAL_PASSED)
        : proposalByMe
          ? agreedAhead
            ? null
            : t("Waiting for the lender's answer")
          : agreedAhead
            ? t("Waiting for your answer")
            : null;
  const [confirming, setConfirming] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  // An English source string (msg), translated when shown.
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  if (cancelled) {
    return (
      <div id="request" data-request-sent className="scroll-mt-4">
        <FocusStatus className="rounded-lg border border-border bg-secondary p-4 font-bold text-secondary-foreground shadow-sm">
          {t("Request cancelled.")}
        </FocusStatus>
      </div>
    );
  }

  return (
    <div id="request" tabIndex={-1} data-request-sent className="scroll-mt-4 space-y-3 rounded-lg border border-border bg-secondary p-4 text-secondary-foreground shadow-sm">
      <p className="font-bold">
        {status === "requested"
          ? t("Request sent. The lender will get back to you.")
          : status === "approved"
            ? approvedLine
            : t("You're borrowing this item. Return it as agreed with the lender.")}
      </p>
      {status === "approved" && approvedNote && <p className="text-sm">{approvedNote}</p>}
      {error && <p role="alert" className="text-sm font-bold text-destructive">{t(error)}</p>}
      <div className="flex flex-wrap gap-2 empty:hidden">
        {/* Messaging opens once the lender approves. */}
        {status !== "requested" && (
          <Button asChild variant="outline">
            <Link href={`/messages/${loanId}`}>{t("Message")}</Link>
          </Button>
        )}
        {status !== "handed_off" && WRITES_ENABLED && (
          <Button variant="outline" disabled={pending} onClick={() => setConfirming(true)}>
            {t("Cancel request")}
          </Button>
        )}
      </div>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Cancel your request?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {status === "approved"
                ? t("The lender already approved it. Cancelling frees the item for the next person.")
                : t("The lender will see that you cancelled it.")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Go back")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setError("");
                startTransition(async () => {
                  const res = await cancelMyRequest(loanId, t.locale).catch(() => ({ ok: false as const, error: SAVE_ERROR }));
                  if (res.ok) setCancelled(true);
                  else setError(res.error);
                });
              }}
            >
              {t("Cancel request")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/** Copy (English source) for a return time that can't be sent yet, or null when it is fine. */
export function returnTimeError(iso: string) {
  if (!iso) return DUE_REQUIRED;
  const problem = dueAtProblem(iso, Date.now());
  return problem === "far" ? DUE_FAR : problem === "past" ? DUE_PAST : null;
}

const noSubscribe = () => () => {};
/** false while rendering on the server and hydrating, true after: the viewer's time zone is only known in the browser. */
function useInBrowser() {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

// One shared clock for the countdowns, ticking every 30 seconds while
// something shows one.
let nowMs = 0;
let nowTimer: ReturnType<typeof setInterval> | undefined;
const nowListeners = new Set<() => void>();
function subscribeNow(listener: () => void) {
  nowListeners.add(listener);
  nowTimer ??= setInterval(() => {
    nowMs = Date.now();
    nowListeners.forEach((l) => l());
  }, 30_000);
  return () => {
    nowListeners.delete(listener);
    if (nowListeners.size === 0) {
      clearInterval(nowTimer);
      nowTimer = undefined;
    }
  };
}
function nowSnapshot() {
  if (!nowMs || Date.now() - nowMs > 30_000) nowMs = Date.now();
  return nowMs;
}
/** The current time in the browser; null on the server and while hydrating (the page may be cached). */
export function useNow() {
  return useSyncExternalStore(subscribeNow, nowSnapshot, () => null);
}

/** "in 3 days", "in 5 hours", "in 20 minutes", in the page language. */
function timeUntil(ms: number, intl: string) {
  const rtf = new Intl.RelativeTimeFormat(intl, { numeric: "always" });
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return rtf.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  return hours < 24 ? rtf.format(hours, "hour") : rtf.format(Math.round(hours / 24), "day");
}

const zoneOf = (intl: string, d: Date, timeZone?: string) =>
  new Intl.DateTimeFormat(intl, { timeZoneName: "short", timeZone }).formatToParts(d).find((p) => p.type === "timeZoneName")?.value ?? "";

/**
 * The short name of a time zone at a moment, the one way the site writes a
 * zone (return times and the picker's hint): an abbreviation such as "EST".
 * Many languages only have an offset ("GMT-5") for most zones; then the common
 * English abbreviation is used where one exists, else that offset.
 * `timeZone` defaults to the browser's own.
 */
export function timeZoneLabel(intl: string, d: Date, timeZone?: string) {
  const own = zoneOf(intl, d, timeZone);
  // An offset ("GMT-5", "UTC+1", Arabic "غرينتش-5") has digits; an abbreviation doesn't.
  if (!/\d/.test(own)) return own;
  const en = zoneOf("en-US", d, timeZone);
  return /^[A-Z]{2,5}$/.test(en) ? en : own;
}

/**
 * A return time in the page language, in the viewer's own time zone (date and
 * short time, plus the zone's short name with `zone`, timeZoneLabel). The
 * server render, and hydration, use UTC and say so; the browser then switches
 * to local time.
 */
export function DueAt({ iso, zone = false }: { iso: string; zone?: boolean }) {
  const t = useT();
  const local = useInBrowser();
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const intl = LOCALE_INFO[t.locale].intl;
  const timeZone = local ? undefined : "UTC";
  const text = new Intl.DateTimeFormat(intl, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone }).format(d);
  return <time dateTime={d.toISOString()}>{zone || !local ? `${text} ${timeZoneLabel(intl, d, timeZone)}` : text}</time>;
}

/**
 * A calendar day (no time of day) in the viewer's own time zone, for loan
 * dates such as "Requested {date}". The server render and hydration use UTC
 * (t.date, the same format); the browser then switches to local time, so a
 * request sent late in the evening shows that evening's date.
 */
export function LocalDay({ iso }: { iso: string }) {
  const t = useT();
  const local = useInBrowser();
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const text = local
    ? new Intl.DateTimeFormat(LOCALE_INFO[t.locale].intl, { year: "numeric", month: "short", day: "numeric" }).format(d)
    : t.date(iso);
  return <time dateTime={d.toISOString()}>{text}</time>;
}

/**
 * Where a loan's return time stands, in one line (lists, cards, the return
 * check): agreed, only proposed, or nothing proposed yet. Lists pass the
 * agreed time when there is one, otherwise the pending proposal.
 */
export function ReturnTimeLine({ dueAt, agreed, zone = false }: { dueAt: string | null; agreed: boolean; zone?: boolean }) {
  const t = useT();
  if (!dueAt) return t("Return time not agreed yet");
  const date = <DueAt iso={dueAt} zone={zone} />;
  return agreed ? t.rich("Agreed return time: {date}", { date }) : t.rich("Proposed return time: {date} (not agreed yet)", { date });
}

/**
 * The item page's public line about the open loan (item_return_time): once
 * agreed, when it is expected back with a countdown, or that the time has
 * passed; before that the proposed time, or that none is agreed yet. No
 * names, no penalty. The countdown and the "passed" check run in the browser
 * (the page is cached), in the viewer's own time zone.
 */
export function ExpectedBack({ dueAt, agreed }: { dueAt: string | null; agreed: boolean }) {
  const t = useT();
  const now = useNow();
  if (!dueAt || !agreed) return <ReturnTimeLine dueAt={dueAt} agreed={false} zone />;
  const ms = Date.parse(dueAt);
  if (Number.isNaN(ms)) return null;
  if (now !== null && ms <= now) return t("The return time has passed.");
  const date = <DueAt iso={dueAt} zone />;
  return now === null
    ? t.rich("Expected back {date}", { date })
    : t.rich("Expected back {date} ({countdown})", { date, countdown: timeUntil(ms - now, LOCALE_INFO[t.locale].intl) });
}

/** Today + `days` at local midnight. */
function dayFromToday(days: number) {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

/** First day of the week for the page language (Intl week info where the browser has it, else Sunday). */
function weekStart(intl: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  try {
    const loc = new Intl.Locale(intl) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const first = loc.getWeekInfo?.().firstDay ?? loc.weekInfo?.firstDay;
    return first ? ((first % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6) : 0;
  } catch {
    return 0;
  }
}

const HOURS = Array.from({ length: 24 }, (_, h) => h);
const MINUTE_STEPS = [0, 15, 30, 45];

/**
 * Return time picker: a day (shadcn Calendar in a Popover, today up to 30 days
 * ahead) and a time (two shadcn Selects, hour and minute in 15-minute steps),
 * all on the person's own clock. Nothing is preselected: the time has to be
 * chosen. Once all three are picked `onChange` gets the instant as an ISO
 * timestamp (UTC), else "". Later than now and at most 30 days ahead is
 * checked by the caller (returnTimeError), the Server Action and the database
 * (supabase/16). Used by the loan card: approving, and proposing a new time.
 * Month, weekday and hour names come from Intl in the page language.
 */
export function ReturnTimeField({
  id,
  value,
  onChange,
  error,
  label,
  disabled,
}: {
  id: string;
  /** ISO timestamp or "". Read once: remount (key) to start from another value. */
  value: string;
  onChange: (iso: string) => void;
  /** Translated error text. */
  error?: string;
  label?: string;
  disabled?: boolean;
}) {
  const t = useT();
  const inBrowser = useInBrowser();
  const [open, setOpen] = useState(false);
  const [start] = useState(() => (value ? new Date(value) : null));
  const valid = start && !Number.isNaN(start.getTime()) ? start : null;
  const [day, setDay] = useState<Date | undefined>(valid ? new Date(valid.getFullYear(), valid.getMonth(), valid.getDate()) : undefined);
  const [hour, setHour] = useState(valid ? String(valid.getHours()) : "");
  const [minute, setMinute] = useState(valid ? String(valid.getMinutes()) : "");
  const intl = LOCALE_INFO[t.locale].intl;
  const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(intl, opts);
  const dayText = (d: Date) => fmt({ year: "numeric", month: "short", day: "numeric" }).format(d);
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error ? errorId : null, hintId].filter(Boolean).join(" ");
  const first = open ? dayFromToday(0) : undefined;
  const last = open ? dayFromToday(DUE_MAX_DAYS) : undefined;
  // An existing time off the 15-minute grid stays choosable.
  const minutes = minute && !MINUTE_STEPS.includes(Number(minute)) ? [...MINUTE_STEPS, Number(minute)].sort((a, b) => a - b) : MINUTE_STEPS;

  const emit = (d: Date | undefined, h: string, m: string) =>
    onChange(d && h !== "" && m !== "" ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), Number(h), Number(m)).toISOString() : "");

  return (
    <div role="group" aria-labelledby={labelId} aria-describedby={describedBy} className="space-y-2">
      <p id={labelId} className="text-sm font-bold">
        {label ?? t("Return by")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              // Contains the visible text (WCAG 2.5.3): no label of its own until a day is chosen.
              aria-label={day ? t("Return date: {date}", { date: dayText(day) }) : undefined}
              aria-invalid={error && !day ? true : undefined}
              aria-describedby={describedBy}
              className="min-w-44 flex-1 justify-between text-base font-normal md:text-sm"
            >
              <span className={day ? "" : "text-muted-foreground"}>
                {day ? dayText(day) : t("Choose a date")}
              </span>
              <CalendarDays aria-hidden className="size-4 shrink-0" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              required
              // Always six weeks, so changing month never changes the height (the slide stays whole).
              fixedWeeks
              selected={day}
              defaultMonth={day ?? first}
              onSelect={(d: Date | undefined) => {
                if (!d) return;
                setDay(d);
                emit(d, hour, minute);
                setOpen(false);
              }}
              disabled={first && last ? [{ before: first }, { after: last }] : undefined}
              startMonth={first}
              endMonth={last}
              dir={t.dir}
              weekStartsOn={weekStart(intl)}
              formatters={{
                formatCaption: (month: Date) => fmt({ month: "long", year: "numeric" }).format(month),
                formatWeekdayName: (d: Date) => fmt({ weekday: "narrow" }).format(d),
                formatDay: (d: Date) => fmt({ day: "numeric" }).format(d),
              }}
              labels={{
                labelNext: () => t("Next month"),
                labelPrevious: () => t("Previous month"),
                labelDayButton: (d: Date) => fmt({ dateStyle: "full" }).format(d),
                labelWeekday: (d: Date) => fmt({ weekday: "long" }).format(d),
                labelGrid: (month: Date) => fmt({ month: "long", year: "numeric" }).format(month),
              }}
              className="[--cell-size:--spacing(10)] md:[--cell-size:--spacing(9)]"
            />
          </PopoverContent>
        </Popover>
        <div className="flex gap-2">
          <Select
            value={hour}
            disabled={disabled}
            onValueChange={(h) => {
              setHour(h);
              emit(day, h, minute);
            }}
          >
            <SelectTrigger aria-label={t("Hour")} aria-invalid={error && hour === "" ? true : undefined} className="w-28">
              <SelectValue placeholder={t("Hour")} />
            </SelectTrigger>
            <SelectContent position="popper" className="max-h-[min(--spacing(72),var(--radix-select-content-available-height))]">
              {HOURS.map((h) => (
                <SelectItem key={h} value={String(h)}>
                  {fmt({ hour: "numeric" }).format(new Date(2000, 0, 1, h))}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={minute}
            disabled={disabled}
            onValueChange={(m) => {
              setMinute(m);
              emit(day, hour, m);
            }}
          >
            <SelectTrigger aria-label={t("Minutes")} aria-invalid={error && minute === "" ? true : undefined} className="w-24">
              <SelectValue placeholder={t("Min")} />
            </SelectTrigger>
            <SelectContent position="popper">
              {minutes.map((m) => (
                <SelectItem key={m} value={String(m)}>
                  {t.number(m, { minimumIntegerDigits: 2 })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p id={hintId} className="text-xs">
        {inBrowser
          ? t("Up to 30 days from now. Times are in your time zone ({zone}).", {
              zone: timeZoneLabel(intl, day ?? new Date()),
            })
          : t("Up to 30 days from now.")}
      </p>
      {error && (
        <p id={errorId} role="alert" className="text-sm font-bold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
