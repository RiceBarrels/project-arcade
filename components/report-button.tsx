"use client";

import { useId, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { Flag } from "lucide-react";
import { BodyHeaderButton } from "@/components/body-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { sendReport } from "@/components/reports/actions";
import { REPORT_DETAILS_MAX, REPORT_ERROR, REPORT_REASONS } from "@/components/reports/shared";
import { useRouter, useT } from "@/i18n/client";
import { WRITES_ENABLED } from "@/lib/domain";

const REASONS = REPORT_REASONS.map((r) => r.label);

type Target = "listing" | "user" | "message";

// Sends public.reports through sendReport: a listing, a person, or one
// message in a chat (reported_message_id; a copy of its text is kept with the
// report, O4). Signed out, "Send report" goes to sign in and back. With
// WRITES_ENABLED off the confirm step shows the sent screen without sending.
// `inBodyHeader`: the button is its page's BodyHeader action, so on phones it
// docks in the top bar once scrolled past (body-header.tsx); the docked copy
// presses this one, so it opens the same dialog.
export function ReportButton({
  target,
  targetId,
  inBodyHeader = false,
}: {
  target: "listing" | "user";
  targetId: string;
  inBodyHeader?: boolean;
}) {
  const t = useT();
  const Trigger = inBodyHeader ? BodyHeaderButton : Button;
  const [open, setOpen] = useState(false);
  return (
    <ReportDialog target={target} targetId={targetId} open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Trigger
          variant="outline"
          size="sm"
          title={t("Something wrong with this listing or user? Let us know.")}
          data-report-target={`${target}:${targetId}`}
        >
          <Flag aria-hidden /> {t("Report")}
        </Trigger>
      </DialogTrigger>
    </ReportDialog>
  );
}

/**
 * The report dialog on its own, for a menu item or a message's toolbar to
 * open (`open` / `onOpenChange`). `children`: its trigger, if it has one.
 * `block`: the person reported, for the unticked "Also block {name}"
 * (person and message reports); blocking runs after the report went through.
 */
export function ReportDialog({
  target,
  targetId,
  open,
  onOpenChange,
  block,
  onBlocked,
  children,
}: {
  target: Target;
  targetId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  block?: { name: string };
  /** The block asked for with the report went through. */
  onBlocked?: () => void;
  children?: React.ReactNode;
}) {
  const t = useT();
  const id = useId();
  const [step, setStep] = useState<"form" | "confirm" | "sent">("form");
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(false);
  // After sending with "Also block": whether the block went through too (null: not asked).
  const [blocked, setBlocked] = useState<boolean | null>(null);
  const [error, setError] = useState(false);
  // An English source string (msg) from sending, translated when shown.
  const [sendError, setSendError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  function send() {
    setSendError("");
    if (!WRITES_ENABLED) return setStep("sent");
    startTransition(async () => {
      // alsoBlock: 1号's sendReport blocks after the report goes in (plan 1.9); until it reads the field,
      // a ticked box is ignored and the sent screen claims no block.
      const input: Parameters<typeof sendReport>[0] & { alsoBlock: boolean } = { target, targetId, reason, details, alsoBlock: !!block && alsoBlock };
      const res = await sendReport(input).catch(() => ({ ok: false as const, error: REPORT_ERROR }));
      if (res.ok) {
        // The data layer says whether the block also went through ("blocked"); before it does, nothing is claimed.
        if (block && alsoBlock) {
          const done = "blocked" in res ? res.blocked === true : null;
          setBlocked(done);
          if (done) onBlocked?.();
        }
        return setStep("sent");
      }
      if ("signedOut" in res && res.signedOut) return router.push(`/login?next=${encodeURIComponent(pathname)}`);
      setSendError(res.error);
    });
  }

  function change(next: boolean) {
    if (!next && pending) return;
    onOpenChange(next);
    if (!next) {
      setStep("form");
      setReason("");
      setDetails("");
      setAlsoBlock(false);
      setBlocked(null);
      setError(false);
      setSendError("");
    }
  }

  const name = block ? <bdi dir="auto">{block.name}</bdi> : null;

  return (
    <Dialog open={open} onOpenChange={change}>
      {children}
      <DialogContent>
        {step === "sent" ? (
          <>
            <DialogHeader>
              <DialogTitle>{t("Report sent")}</DialogTitle>
              <DialogDescription>
                {blocked === true
                  ? t.rich("Report sent, and {name} is blocked.", { name })
                  : blocked === false
                    ? t.rich("Report sent, but we couldn't block {name}. Please try blocking again.", { name })
                    : t("Report sent. Thanks for helping keep the arcade friendly.")}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => change(false)}>{t("Close")}</Button>
            </DialogFooter>
          </>
        ) : step === "confirm" ? (
          <>
            <DialogHeader>
              <DialogTitle>{t("Send this report?")}</DialogTitle>
              <DialogDescription>
                {t("Send this report? We'll review it, but we may not be able to reply to you personally.")}
              </DialogDescription>
            </DialogHeader>
            {sendError && <p role="alert" className="text-sm font-bold text-destructive">{t(sendError)}</p>}
            <DialogFooter>
              <Button variant="outline" disabled={pending} onClick={() => setStep("form")}>{t("Cancel")}</Button>
              <Button aria-busy={pending || undefined} disabled={pending} onClick={send}>{t("Send report")}</Button>
            </DialogFooter>
          </>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!reason) {
                setError(true);
                return;
              }
              setStep("confirm");
            }}
          >
            <DialogHeader>
              <DialogTitle>
                {target === "message" ? t("Report this message") : target === "user" ? t("Report this user") : t("Report this listing")}
              </DialogTitle>
              <DialogDescription>{t("Thanks for flagging it. Tell us what's wrong and we'll take a look.")}</DialogDescription>
            </DialogHeader>
            {target === "message" && <p className="text-sm font-medium">{t("A copy of this message is kept with your report.")}</p>}
            <RadioGroup
              value={reason}
              onValueChange={(v) => {
                setReason(v);
                setError(false);
              }}
              aria-label={t("Reason")}
              aria-invalid={error}
              className="gap-1"
            >
              {REASONS.map((r) => (
                <label key={r} className="flex cursor-pointer items-center gap-3 py-2 font-medium">
                  <RadioGroupItem value={r} /> {t(r)}
                </label>
              ))}
            </RadioGroup>
            {error && <p role="alert" className="text-sm font-bold text-destructive">{t("Please pick a reason.")}</p>}
            <div className="space-y-2">
              <Label htmlFor={`${id}-details`}>{t("Anything else we should know? (optional)")}</Label>
              <Textarea
                id={`${id}-details`}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={REPORT_DETAILS_MAX}
                placeholder={t("What happened? Keep it factual.")}
              />
            </div>
            {block && (
              <label htmlFor={`${id}-block`} className="flex cursor-pointer items-center gap-3 py-2 font-medium">
                <Checkbox id={`${id}-block`} checked={alsoBlock} onCheckedChange={(v) => setAlsoBlock(v === true)} />
                {t.rich("Also block {name}", { name })}
              </label>
            )}
            <p className="text-xs">
              {t(
                "We review reports as a small non-profit project, so replies may take a while. For emergencies, contact your local emergency services, not us. Found a bug or have an idea instead? Use Send feedback.",
              )}
            </p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => change(false)}>{t("Cancel")}</Button>
              <Button type="submit">{t("Send report")}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
