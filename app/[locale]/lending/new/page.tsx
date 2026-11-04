import { Suspense } from "react";
import type { Metadata } from "next";
import { ListForm } from "@/components/list-form";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { TopBar } from "@/components/mobile/top-bar";
import { StepSkeleton } from "@/components/listing/step-skeleton";
import { localePath } from "@/i18n/config";
import { alternates, getLocale, getT } from "@/i18n/server";
import { requireUser } from "@/lib/data/session";
import { browserGeocoding } from "@/lib/geocode";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("List your gear"), alternates: await alternates("/lending/new") };
}

export default async function ListPage() {
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Second level under Lending: on phones the top bar's back button returns there. */}
      <TopBar back fallback="/lending" />
      <BodyHeader>
        <BodyHeaderTitle>{t("List your gear")}</BodyHeaderTitle>
        <BodyHeaderDescription>
          {t(
            "Got gear you're happy to lend? Add it here. It takes a couple of minutes: a title, a few photos, the condition it's in, and a meeting place.",
          )}
        </BodyHeaderDescription>
        <BodyHeaderDescription className="text-sm font-bold">
          {t("You approve every request. You can say no, and you can take a listing down at any time.")}
        </BodyHeaderDescription>
      </BodyHeader>
      {/* Phones, on a client navigation: the placeholder fills the screen, as the step form will (step-skeleton.tsx). */}
      <Suspense fallback={<StepSkeleton />}>
        <SignedInListForm />
      </Suspense>
    </div>
  );
}

// proxy.ts already redirects signed-out visitors; this re-checks on the server.
// GEOCODER_BROWSER is read here, per request (after the sign-in check, never in the prerendered shell),
// so changing it and redeploying is enough to switch the browser's Nominatim on or off.
async function SignedInListForm() {
  await requireUser(localePath("/lending/new", await getLocale()));
  return <ListForm nominatim={browserGeocoding()} />;
}
