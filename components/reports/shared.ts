// Report reasons shared by the report dialog (components/report-button.tsx) and
// sendReport (./actions.ts). Each maps to a public.reports.reason_code
// (supabase/06-queue-fixes.sql). The English label picked starts `details`
// (followed by what the person wrote), so moderators see the original reason
// where two map to one code, and "other" always carries text
// (reports_other_needs_text). English source strings (msg): translate where shown.

import { msg } from "@/i18n/msg";

export type ReasonCode = "spam" | "unsafe_item" | "prohibited_item" | "harassment" | "scam" | "other";

export const REPORT_REASONS: { label: string; code: ReasonCode }[] = [
  { label: msg("Unsafe or dangerous item"), code: "unsafe_item" },
  { label: msg("Illegal or prohibited item"), code: "prohibited_item" },
  { label: msg("Fake or misleading listing"), code: "scam" },
  { label: msg("Item not as described"), code: "other" },
  { label: msg("Harassment or abuse"), code: "harassment" },
  { label: msg("Spam"), code: "spam" },
  { label: msg("Something else"), code: "other" },
];

export const REPORT_DETAILS_MAX = 1000;
export const REPORT_ERROR = msg("Couldn't send your report. Please try again.");
// Limits from supabase/13.
export const REPORT_DUPLICATE = msg("You've already reported this. Thanks, we'll take a look.");
export const REPORT_RATE = msg("You've sent a lot of reports today. Please try again tomorrow.");
