import { Suspense } from "react";
import type { Metadata } from "next";
import { TriangleAlert, UserRound } from "lucide-react";
import { BodyHeader, BodyHeaderTitle } from "@/components/body-header";
import { DeleteAccount } from "@/components/settings/delete-account";
import { DevicePrefs } from "@/components/settings/device-prefs";
import { ProfileForm } from "@/components/settings/profile-form";
import { localePath } from "@/i18n/config";
import { alternates, getT } from "@/i18n/server";
import { BlockedList } from "@/components/blocks/blocked-list";
import { loanBlock } from "@/lib/data/account";
import { getMyBlocks } from "@/lib/data/conversations";
import { requireUser } from "@/lib/data/session";
import { TopBar } from "@/components/mobile/top-bar";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Account settings"), alternates: await alternates("/settings") };
}

// Static shell: the title. Everything that reads the session streams in below.
export default async function SettingsPage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <TopBar back fallback="/profile" />
      <BodyHeader>
        <BodyHeaderTitle>{t("Account settings")}</BodyHeaderTitle>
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
  const [block, blocked] = await Promise.all([loanBlock(user.id), getMyBlocks(user.id)]);

  return (
    <div className="space-y-10">
      <section aria-labelledby="settings-profile">
        <h2 id="settings-profile" className="mb-5 flex items-center gap-2 text-2xl font-bold">
          <UserRound aria-hidden className="size-6" /> {t("Profile")}
        </h2>
        <ProfileForm
          initial={{ display_name: user.display_name, city: user.city ?? "", bio: user.bio ?? "" }}
        />
      </section>

      <DevicePrefs />

      <BlockedList initial={blocked} />

      <section aria-labelledby="settings-delete">
        {/* The one filled heading on the page: deleting can't be undone. */}
        <h2
          id="settings-delete"
          className="flex items-center gap-2 rounded-lg bg-destructive px-4 py-3 text-2xl font-bold text-destructive-foreground"
        >
          <TriangleAlert aria-hidden className="size-6" /> {t("Delete account")}
        </h2>
        <div className="pt-4">
          <DeleteAccount loanBlock={block === "unknown" ? null : block} />
        </div>
      </section>
    </div>
  );
}

function SettingsFallback() {
  return (
    <div aria-hidden className="space-y-10">
      <div className="h-96 animate-pulse rounded-lg bg-muted" />
      <div className="h-64 animate-pulse rounded-lg bg-muted" />
    </div>
  );
}
