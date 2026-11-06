import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { alternates, getT } from "@/i18n/server";
import { displayName } from "@/components/display-name";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { ItemCard } from "@/components/item-card";
import { leadPhotoIndex } from "@/components/item-photo";
import { ProfileStatsGrid } from "@/components/profile-stats";
import { MemberAvatar } from "@/components/member-avatar";
import { MessageButton, ProfileMenu } from "@/components/messages/profile-actions";
import type { Person } from "@/components/messages/types";
import { getProfile, itemsByOwner, profileStatsOrNull } from "@/lib/data/catalogue";
import { getBlockContext } from "@/lib/data/conversations";
import { getCurrentUser } from "@/lib/data/session";
import { memberSince } from "@/lib/domain";
import { TopBar } from "@/components/mobile/top-bar";

export async function generateMetadata({ params }: PageProps<"/[locale]/profile/[id]">): Promise<Metadata> {
  const { id } = await params;
  // Metadata must never take the page down: fall back to a generic title.
  const [person, t] = await Promise.all([getProfile(id).catch(() => null), getT()]);
  return { title: person?.display_name ?? t("Profile"), alternates: await alternates(`/profile/${id}`) };
}

export default async function PublicProfilePage({ params }: PageProps<"/[locale]/profile/[id]">) {
  const t = await getT();
  return (
    <Suspense
      fallback={
        <>
          <TopBar back fallback="/" />
          <p className="font-bold">{t("Loading…")}</p>
        </>
      }
    >
      <ProfileContent params={params} />
    </Suspense>
  );
}

async function ProfileContent({ params }: { params: PageProps<"/[locale]/profile/[id]">["params"] }) {
  const { id } = await params;
  const [person, t] = await Promise.all([getProfile(id), getT()]);
  if (!person) notFound(); // proxy.ts already 404s unknown ids before rendering
  const [stats, listings] = await Promise.all([profileStatsOrNull(person.id), itemsByOwner(person.id)]);
  // The one card photo in view on load, preloaded (item-photo.tsx), as in the home page results.
  const lead = leadPhotoIndex(listings);

  return (
    <div className="space-y-8">
      <TopBar back fallback="/" />
      <BodyHeader className="flex flex-wrap items-center gap-5">
        <MemberAvatar size="xl" tone="secondary" />
        <div className="min-w-0 flex-1">
          <BodyHeaderTitle dir="auto" className="text-3xl break-words ltr:text-left rtl:text-right">
            {displayName(person.display_name)}
          </BodyHeaderTitle>
          <BodyHeaderDescription className="font-medium">
            {person.city
              ? t("{city} · member since {date}", { city: person.city, date: memberSince(person.created_at, t) })
              : t("member since {date}", { date: memberSince(person.created_at, t) })}
          </BodyHeaderDescription>
          {person.bio && <p dir="auto" className="mt-1 text-sm ltr:text-left rtl:text-right">{person.bio}</p>}
        </div>
        {/* "Message {name}" (the one that docks in the phone bar) and "More actions" (Report, Block); gone when
            empty (your own profile). Read per visitor, never inside the cached profile reads. */}
        <div className="flex flex-wrap items-center gap-2 empty:hidden">
          <Suspense fallback={null}>
            <ProfileActions person={{ id: person.id, display_name: person.display_name }} />
          </Suspense>
        </div>
      </BodyHeader>
      {stats && <ProfileStatsGrid stats={stats} />}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">{t("Listings")}</h2>
        {listings.length === 0 ? (
          <p className="font-medium">{t("No listings yet.")}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {listings.map((item, i) => <li key={item.id}><ItemCard item={item} preload={i === lead} /></li>)}
          </ul>
        )}
      </section>
    </div>
  );
}

async function ProfileActions({ person }: { person: Person }) {
  const user = await getCurrentUser();
  if (user?.id === person.id) return null;
  // Signed out: both still show; their links and actions send the visitor to sign in.
  const { blocked, risks } = user ? await getBlockContext(user.id, person.id) : { blocked: false, risks: [] };
  return (
    <>
      <MessageButton person={person} />
      <ProfileMenu person={person} blocked={blocked} risks={risks} />
    </>
  );
}
