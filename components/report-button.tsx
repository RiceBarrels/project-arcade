"use client";

import { useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { Flag } from "lucide-react";
import { BodyHeaderButton } from "@/components/body-header";
import { Button } from "@/components/ui/button";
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

// Sends public.reports (reported_item_id XOR reported_user_id) through
// sendReport. Signed out, "Send report" goes to sign in and back. With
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
  const [step, setStep] = useState<"form" | "confirm" | "sent">("form");
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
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
      const res = await sendReport({ target, targetId, reason, details }).catch(() => ({ ok: false as const, error: REPORT_ERROR }));
      if (res.ok) return setStep("sent");
      if ("signedOut" in res && res.signedOut) return router.push(`/login?next=${encodeURIComponent(pathname)}`);
      setSendError(res.error);
    });
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setStep("form");
      setReason("");
      setDetails("");
      setError(false);
      setSendError("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
      <DialogContent>
        {step === "sent" ? (
          <>
            <DialogHeader>
              <DialogTitle>{t("Report sent")}</DialogTitle>
              <DialogDescription>{t("Report sent. Thanks for helping keep the arcade friendly.")}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => onOpenChange(false)}>{t("Close")}</Button>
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
              <Button disabled={pending} onClick={send}>{t("Send report")}</Button>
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
              <DialogTitle>{target === "user" ? t("Report this user") : t("Report this listing")}</DialogTitle>
              <DialogDescription>{t("Thanks for flagging it. Tell us what's wrong and we'll take a look.")}</DialogDescription>
            </DialogHeader>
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
              <Label htmlFor={`report-details-${targetId}`}>{t("Anything else we should know? (optional)")}</Label>
              <Textarea
                id={`report-details-${targetId}`}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={REPORT_DETAILS_MAX}
                placeholder={t("What happened? Keep it factual.")}
              />
            </div>
            <p className="text-xs">
              {t(
                "We review reports as a small non-profit project, so replies may take a while. For emergencies, contact your local emergency services, not us. Found a bug or have an idea instead? Use Send feedback.",
              )}
            </p>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("Cancel")}</Button>
              <Button type="submit">{t("Send report")}</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
