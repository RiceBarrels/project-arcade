import { ProfileStatsView } from "@/components/profile-stats-view";
import { getT } from "@/i18n/server";
import type { ProfileStats } from "@/lib/domain";

// The stats grid on a server page (the markup: profile-stats-view.tsx).
export async function ProfileStatsGrid({ stats }: { stats: ProfileStats }) {
  const t = await getT();
  return <ProfileStatsView stats={stats} t={t} />;
}
