import type { Translator } from "@/i18n/core";
import type { ProfileStats } from "@/lib/domain";

// Simple trust signals from public.profile_stats(). borrowed_damaged is null
// until supabase/06-queue-fixes.sql is applied; it then shows as a number.
// Takes `t` (no getT here), so it renders on the server (ProfileStatsGrid) and
// in the browser (the Me page's last-seen copy), with its keys in the client
// dictionary.
export function ProfileStatsView({ stats, t }: { stats: ProfileStats; t: Translator }) {
  const lent = stats.loans_completed + stats.loans_damaged;
  const borrowed = stats.borrowed_returned + (stats.borrowed_damaged ?? 0);
  const cells = [
    { label: t("Lent out"), value: t.number(lent), hint: t("{count} listed", { count: stats.items_listed }) },
    { label: t("Borrowed"), value: t.number(borrowed), hint: t("{count} returned OK", { count: stats.borrowed_returned }) },
    { label: t("Came back damaged"), value: t.number(stats.loans_damaged), hint: t("as lender") },
    { label: t("Returned damaged"), value: stats.borrowed_damaged == null ? "–" : t.number(stats.borrowed_damaged), hint: t("as borrower") },
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
      {cells.map((c) => (
        <div key={c.label} className="text-center">
          <dt className="text-xs font-bold">{c.label}</dt>
          <dd className="text-3xl font-bold">{c.value}</dd>
          <dd className="text-xs">{c.hint}</dd>
        </div>
      ))}
    </dl>
  );
}
