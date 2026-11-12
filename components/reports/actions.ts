"use server";

import { blockMember } from "@/components/blocks/actions";
import { isUuid, WRITES_ENABLED } from "@/lib/domain";
import { getCurrentUserOrUnknown } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { REPORT_DETAILS_MAX, REPORT_DUPLICATE, REPORT_ERROR, REPORT_RATE, REPORT_REASONS } from "./shared";

// Stores one report for the signed-in user (public.reports: write-only inbox,
// reporters can't read other people's reports; moderation happens in the
// dashboard). A Server Action is a public endpoint, so it re-reads the session
// and re-validates. Errors are English source strings the dialog translates.
// A message report (supabase/26) names the message and its sender; the
// database keeps a copy of the text with the report (O4). "Also block" runs
// block_member after the report went through.

/** blocked: only when alsoBlock was asked; false = the report went through but the block didn't. */
export type ReportResult = { ok: true; blocked?: boolean } | { ok: false; error: string; signedOut?: boolean };

export async function sendReport(input: {
  target: unknown;
  targetId: unknown;
  reason: unknown;
  details: unknown;
  alsoBlock?: unknown;
}): Promise<ReportResult> {
  if (!WRITES_ENABLED) return { ok: false, error: REPORT_ERROR };
  const user = await getCurrentUserOrUnknown();
  // Auth unreachable (undefined): not known to be signed out, so the plain error (no trip to sign in).
  if (user === undefined) return { ok: false, error: REPORT_ERROR };
  if (!user) return { ok: false, error: REPORT_ERROR, signedOut: true };

  const reason = REPORT_REASONS.find((r) => r.label === input.reason);
  const { target, targetId } = input;
  if (
    !reason ||
    (target !== "listing" && target !== "user" && target !== "message") ||
    typeof targetId !== "string" ||
    !isUuid(targetId)
  ) {
    return { ok: false, error: REPORT_ERROR };
  }
  if (target === "user" && targetId === user.id) return { ok: false, error: REPORT_ERROR };
  const details = typeof input.details === "string" ? input.details.trim().slice(0, REPORT_DETAILS_MAX) : "";

  const supabase = await createClient();
  // A message: its sender, read under RLS (members of its chat only). Not your own, not a removed one.
  let sender: string | null = null;
  if (target === "message") {
    const { data, error: readError } = await supabase.from("messages").select("sender_id").eq("id", targetId).maybeSingle();
    sender = (data as { sender_id: string | null } | null)?.sender_id ?? null;
    if (readError || !sender || sender === user.id) return { ok: false, error: REPORT_ERROR };
  }
  const { error } = await supabase.from("reports").insert({
    reporter_id: user.id,
    ...(target === "listing"
      ? { reported_item_id: targetId }
      : target === "user"
        ? { reported_user_id: targetId }
        : { reported_user_id: sender, reported_message_id: targetId }),
    reason_code: reason.code,
    details: details ? `${reason.label}\n\n${details}` : reason.label,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, error: REPORT_DUPLICATE };
    if (error.message?.includes("report_rate_limited")) return { ok: false, error: REPORT_RATE };
    return { ok: false, error: REPORT_ERROR };
  }
  const blockId = target === "message" ? sender : target === "user" ? targetId : null;
  if (input.alsoBlock === true && blockId) {
    const blocked = await blockMember(blockId).catch(() => ({ ok: false as const }));
    return { ok: true, blocked: blocked.ok };
  }
  return { ok: true };
}
