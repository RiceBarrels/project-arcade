import { Suspense } from "react";
import type { Metadata } from "next";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { TopBar } from "@/components/mobile/top-bar";
import { ThemeChoices } from "@/components/theme";
import { alternates, getT } from "@/i18n/server";
import { getCurrentUser } from "@/lib/data/session";

// Appearance page (level 2, opened from the Me page's Appearance row on
// phones and the account menu on wider screens; the footer has a short menu
// with the same three choices). Public, like /language: it works signed out
// too, so it lives outside /settings and /profile, which proxy.ts keeps
// private. The choice stays in this browser (lib/theme.ts: storage, applied by
// the head script before paint).

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Appearance"), alternates: await alternates("/appearance") };
}

export default async function AppearancePage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back without in-site history: Me when signed in (where its row is), else home. */}
      <Suspense fallback={<TopBar back fallback="/" />}>
        <AppearanceTopBar />
      </Suspense>
      <BodyHeader>
        <BodyHeaderTitle>{t("Appearance")}</BodyHeaderTitle>
        <BodyHeaderDescription className="text-muted-foreground">{t("Choose how the site looks on this device.")}</BodyHeaderDescription>
      </BodyHeader>
      <ThemeChoices />
    </div>
  );
}

async function AppearanceTopBar() {
  const user = await getCurrentUser().catch(() => null);
  return <TopBar back fallback={user ? "/profile" : "/"} />;
}
