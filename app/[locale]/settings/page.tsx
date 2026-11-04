import { Suspense } from "react";
import type { Metadata } from "next";
import { ChevronRight, SunMoon, TriangleAlert, UserRound } from "lucide-react";
import { BodyHeader, BodyHeaderTitle } from "@/components/body-header";
import { DeleteAccount } from "@/components/settings/delete-account";
import { DevicePrefs } from "@/components/settings/device-prefs";
import { CurrentThemeLabel } from "@/components/theme";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/link";
import { ProfileForm } from "@/components/settings/profile-form";
import { localePath } from "@/i18n/config";
import { alternates, getT } from "@/i18n/server";
import { loanBlock } from "@/lib/data/account";
import { requireUser } from "@/lib/data/session";
import { TopBar } from "@/components/mobile/top-bar";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Settings"), alternates: await alternates("/settings") };
}

// Static shell: the title. Everything that reads the session streams in below.
export default async function SettingsPage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <TopBar back fallback="/profile" />
      <BodyHeader>
        <BodyHeaderTitle>{t("Settings")}</BodyHeaderTitle>
      </BodyHeader>
      <Suspense fallback={<SettingsFallback />}>
        <SettingsBody />
      </Suspense>
    </div>
  );
}

async function SettingsBody() {
  const t = await getT();
  const user = await requireUser(localePath("/settings", t.locale));
  const block = await loanBlock(user.id);

  return (
    <div className="space-y-10">
      <section aria-labelledby="settings-profile" className="rounded-lg border border-border bg-card p-5 text-card-foreground shadow sm:p-6">
        <h2 id="settings-profile" className="mb-5 flex items-center gap-2 text-2xl font-bold">
          <UserRound aria-hidden className="size-6" /> {t("Profile")}
        </h2>
        <ProfileForm
          initial={{ display_name: user.display_name, city: user.city ?? "", bio: user.bio ?? "" }}
        />
      </section>

      {/* The theme has its own page (/appearance, public like /language); this row shows the current choice. */}
      <Card className="py-0">
        <Link
          href="/appearance"
          className="press-row flex min-h-14 items-center gap-3 rounded-xl px-4 py-3 text-base outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
        >
          <SunMoon aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("Appearance")}</span>
            <CurrentThemeLabel className="block text-sm text-muted-foreground" />
          </span>
          <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
        </Link>
      </Card>

      <DevicePrefs />

      <section aria-labelledby="settings-delete" className="overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow">
        <h2
          id="settings-delete"
          className="flex items-center gap-2 border-b border-border bg-destructive px-5 py-3 text-2xl font-bold text-destructive-foreground sm:px-6"
        >
          <TriangleAlert aria-hidden className="size-6" /> {t("Delete account")}
        </h2>
        <div className="p-5 sm:p-6">
          <DeleteAccount loanBlock={block === "unknown" ? null : block} />
        </div>
      </section>
    </div>
  );
}

function SettingsFallback() {
  return (
    <div aria-hidden className="space-y-10">
      <div className="h-96 animate-pulse rounded-lg border border-border bg-muted shadow" />
      <div className="h-64 animate-pulse rounded-lg border border-border bg-muted shadow" />
    </div>
  );
}
