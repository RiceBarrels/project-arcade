import { Suspense } from "react";
import { ChevronRight, Globe, Handshake, ListOrdered, LogOut, MessageSquare, Settings, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { Avatar } from "@/components/avatar";
import { displayName } from "@/components/display-name";
import { BodyHeader, BodyHeaderButton, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { ProfileStatsGrid } from "@/components/profile-stats";
import { FeedbackTrigger } from "@/components/feedback/feedback-trigger";
import { LOCALE_INFO, localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getLocale, getT } from "@/i18n/server";
import { getProfileStats } from "@/lib/data/catalogue";
import { getOffersOnMyItems, getWaitingRequests } from "@/lib/data/me";
import { requireUser } from "@/lib/data/session";
import { memberSince } from "@/lib/domain";
import { signOut } from "@/lib/auth/actions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Profile"), alternates: await alternates("/profile") };
}

// Private (proxy.ts redirects signed-out visitors). Everything below reads the
// session, so it streams in behind one boundary.
export default async function ProfilePage({ searchParams }: PageProps<"/[locale]/profile">) {
  const t = await getT();
  return (
    <Suspense fallback={<p className="font-medium">{t("Loading…")}</p>}>
      <MyProfile searchParams={searchParams} />
    </Suspense>
  );
}

async function MyProfile({ searchParams }: { searchParams: PageProps<"/[locale]/profile">["searchParams"] }) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const me = await requireUser(localePath("/profile", locale));
  const [sp, stats, incoming, offers] = await Promise.all([
    searchParams,
    getProfileStats(me.id),
    getWaitingRequests(me.id),
    getOffersOnMyItems(me.id),
  ]);
  // Requests and queue offers are answered on /messages; here is only a pointer.
  // An offer whose person already asked for the item counts as their request (skip_offer refuses it).
  const asked = new Set(incoming.map((l) => `${l.item_id}|${l.borrower_id}`));
  const waitingOffers = offers.filter((o) => !(o.person && asked.has(`${o.item.id}|${o.person.id}`))).length;

  return (
    <div className="space-y-10">
      {sp.password === "updated" && (
        <p role="status" className="rounded-lg bg-secondary p-3 font-medium text-secondary-foreground">
          {t("Your password has been updated.")}
        </p>
      )}
      <BodyHeader className="flex flex-wrap items-center gap-5 rounded-xl bg-card p-5 text-card-foreground ring-1 ring-foreground/10 sm:p-6">
        <Avatar />
        <div className="min-w-0 flex-1">
          <BodyHeaderTitle dir="auto" className="text-3xl break-words ltr:text-left rtl:text-right">
            {displayName(me.display_name)}
          </BodyHeaderTitle>
          <BodyHeaderDescription className="text-muted-foreground">
            {me.city
              ? t("{city} · member since {date}", { city: me.city, date: memberSince(me.created_at, t) })
              : t("member since {date}", { date: memberSince(me.created_at, t) })}
          </BodyHeaderDescription>
          {me.bio && <p dir="auto" className="mt-1 text-sm ltr:text-left rtl:text-right">{me.bio}</p>}
        </div>
        {/* Dock in the phone top bar once scrolled past (body-header.tsx). */}
        <div className="flex flex-wrap gap-2">
          <BodyHeaderButton asChild variant="outline" size="sm" short={t.ctx("body header short", "Public profile")}>
            <Link href={`/profile/${me.id}`}>
              <UserRound aria-hidden />
              {t("See your public profile")}
            </Link>
          </BodyHeaderButton>
          <BodyHeaderButton asChild variant="outline" size="sm">
            <Link href="/settings">
              <Settings aria-hidden />
              {t("Settings")}
            </Link>
          </BodyHeaderButton>
        </div>
      </BodyHeader>

      <MeLinks />

      <ProfileStatsGrid stats={stats} />

      {(incoming.length > 0 || waitingOffers > 0) && (
        <Link
          href="/messages"
          className="flex min-h-14 items-center gap-3 rounded-xl bg-secondary p-4 font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <MessageSquare aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 flex-1">
            {incoming.length > 0 && (
              <span className="block">{t.plural(incoming.length, "{count} request waiting for your answer", "{count} requests waiting for your answer")}</span>
            )}
            {waitingOffers > 0 && (
              <span className="block">{t.plural(waitingOffers, "{count} queue offer not answered yet", "{count} queue offers not answered yet")}</span>
            )}
          </span>
          <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
        </Link>
      )}

      {/* Listings and loans out moved to the Lending tab. */}
      <Link
        href="/lending"
        className="press-surface flex min-h-14 items-center gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Handshake aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t("Lending")}</span>
          <span className="block text-sm text-muted-foreground">{t("Your listings, and what you have lent out")}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
      </Link>
    </div>
  );
}

// Phone-only entries (docs/copy-en.md 18.3): the "Me" tab is the way to the
// queue, settings and the language (Messages has its own tab).
async function MeLinks() {
  const t = await getT();
  const info = LOCALE_INFO[t.locale];
  const row =
    "press-row flex min-h-14 w-full items-center gap-3 border-b px-4 py-2 text-start last:border-b-0 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring";
  return (
    <nav aria-label={t("Your account")} className="overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10 md:hidden">
      <Link href="/queue" className={row}>
        <ListOrdered aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t("My queue")}</span>
          <span className="block text-sm text-muted-foreground">{t("Your place in any queues")}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
      </Link>
      <Link href="/settings" className={row}>
        <Settings aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t("Settings")}</span>
          <span className="block text-sm text-muted-foreground">{t("Profile and account")}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
      </Link>
      <Link href="/language" className={row}>
        <Globe aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t("Language")}</span>
          {/* The current language in its own language (not translated). */}
          <span lang={info.htmlLang} dir={info.dir} className="block text-sm text-muted-foreground">
            {info.nativeName}
          </span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
      </Link>
      <FeedbackTrigger variant="me" signedIn />
      <form action={signOut}>
        <input type="hidden" name="locale" value={t.locale} />
        <button type="submit" className={row}>
          <LogOut aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
          <span className="flex-1 font-semibold">{t("Sign out")}</span>
        </button>
      </form>
    </nav>
  );
}
