import { Suspense } from "react";
import type { Metadata } from "next";
import { LanguageChoices } from "@/components/locale-switcher";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { TopBar } from "@/components/mobile/top-bar";
import { alternates, getT } from "@/i18n/server";
import { getCurrentUser } from "@/lib/data/session";

// Language page (level 2, opened from the Me page's Language row). Public:
// it works signed out too, so it lives outside /settings and /profile, which
// proxy.ts keeps private. The choice is the pa_locale cookie only.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Language"), alternates: await alternates("/language") };
}

export default async function LanguagePage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back without in-site history (e.g. right after switching, a full load): Me when signed in, else home. */}
      <Suspense fallback={<TopBar back fallback="/" />}>
        <LanguageTopBar />
      </Suspense>
      <BodyHeader>
        <BodyHeaderTitle>{t("Language")}</BodyHeaderTitle>
        <BodyHeaderDescription className="text-muted-foreground">
          {t("Choose the language for the site. Your choice is saved on this device.")}
        </BodyHeaderDescription>
      </BodyHeader>
      <LanguageChoices />
    </div>
  );
}

async function LanguageTopBar() {
  const user = await getCurrentUser().catch(() => null);
  return <TopBar back fallback={user ? "/profile" : "/"} />;
}
