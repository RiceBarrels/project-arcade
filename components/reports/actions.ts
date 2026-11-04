"use server";

import { isUuid, WRITES_ENABLED } from "@/lib/domain";
import { getCurrentUser } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { REPORT_DETAILS_MAX, REPORT_DUPLICATE, REPORT_ERROR, REPORT_RATE, REPORT_REASONS } from "./shared";

// Stores one report for the signed-in user (public.reports: write-only inbox,
// reporters can't read other people's reports; moderation happens in the
// dashboard). A Server Action is a public endpoint, so it re-reads the session
// and re-validates. Errors are English source strings the dialog translates.

export type ReportResult = { ok: true } | { ok: false; error: string; signedOut?: boolean };

export async function sendReport(input: {
  target: unknown;
  targetId: unknown;
  reason: unknown;
  details: unknown;
}): Promise<ReportResult> {
  if (!WRITES_ENABLED) return { ok: false, error: REPORT_ERROR };
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: REPORT_ERROR, signedOut: true };

  const reason = REPORT_REASONS.find((r) => r.label === input.reason);
  const { target, targetId } = input;
  if (!reason || (target !== "listing" && target !== "user") || typeof targetId !== "string" || !isUuid(targetId)) {
    return { ok: false, error: REPORT_ERROR };
  }
  if (target === "user" && targetId === user.id) return { ok: false, error: REPORT_ERROR };
  const details = typeof input.details === "string" ? input.details.trim().slice(0, REPORT_DETAILS_MAX) : "";

  const supabase = await createClient();
  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    ...(target === "listing" ? { reported_item_id: targetId } : { reported_user_id: targetId }),
    reason_code: reason.code,
    details: details ? `${reason.label}\n\n${details}` : reason.label,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, error: REPORT_DUPLICATE };
    if (error.message?.includes("report_rate_limited")) return { ok: false, error: REPORT_RATE };
    return { ok: false, error: REPORT_ERROR };
  }
  return { ok: true };
}
