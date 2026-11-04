import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ListForm } from "@/components/list-form";
import { BodyHeader, BodyHeaderTitle } from "@/components/body-header";
import { TopBar } from "@/components/mobile/top-bar";
import { StepSkeleton } from "@/components/listing/step-skeleton";
import { localePath } from "@/i18n/config";
import { alternates, getT } from "@/i18n/server";
import { getMyItem } from "@/lib/data/me";
import { requireUser } from "@/lib/data/session";
import { browserGeocoding } from "@/lib/geocode";

// Typed by hand (same shape as PageProps<"/[locale]/item/[id]/edit">) so it type-checks before route types are regenerated.
type EditParams = Promise<{ locale: string; id: string }>;

export async function generateMetadata({ params }: { params: EditParams }): Promise<Metadata> {
  const [{ id }, t] = await Promise.all([params, getT()]);
  return { title: t("Edit listing"), alternates: await alternates(`/item/${id}/edit`) };
}

// Owner only: the listing is read with the session user's id (taken-down ones
// included); anyone else gets the 404 page. updateListing checks again.
export default async function EditListingPage({ params }: { params: EditParams }) {
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <TopBar back fallback="/lending" />
      <BodyHeader>
        <BodyHeaderTitle>{t("Edit listing")}</BodyHeaderTitle>
      </BodyHeader>
      {/* Phones: the edit form opens on its overview, past the first step, so the header starts docked in the
          top bar. Here, outside the form's Suspense boundary, the marker is in the first HTML and the first
          commit (components/body-header.tsx, globals.css), so the header never animates away on arrival. */}
      <span data-body-header-docked="" hidden />
      {/* Phones, on a client navigation: the placeholder fills the screen, as the step form will (step-skeleton.tsx). */}
      <Suspense fallback={<StepSkeleton />}>
        <EditForm params={params} />
      </Suspense>
    </div>
  );
}

async function EditForm({ params }: { params: EditParams }) {
  const [{ id }, t] = await Promise.all([params, getT()]);
  const user = await requireUser(localePath(`/item/${id}/edit`, t.locale));
  const item = await getMyItem(id, user.id);
  if (!item) notFound();
  // Read per request, after the sign-in check (as on /lending/new): the browser's Nominatim switch.
  return (
    <ListForm
      nominatim={browserGeocoding()}
      edit={{
        id: item.id,
        owner_id: item.owner_id,
        title: item.title,
        category: item.category,
        condition: item.condition,
        description: item.description,
        is_free: item.is_free,
        fee_amount: item.fee_amount,
        fee_period: item.fee_period,
        damage_price: item.damage_price,
        damage_waived: item.damage_waived,
        photos: item.photos,
        status: item.status,
        approx: item.approx,
        location: item.location,
      }}
    />
  );
}
