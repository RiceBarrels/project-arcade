import { Suspense } from "react";
import { ChevronRight, Globe, Handshake, ListOrdered, LogOut, MessageSquare, Settings, SunMoon, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { MemberAvatar } from "@/components/member-avatar";
import { displayName } from "@/components/display-name";
import { BodyHeader, BodyHeaderButton, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { ProfileStatsGrid } from "@/components/profile-stats";
import { FLAT_LIST, FLAT_ROW } from "@/components/flat-list";
import { FeedbackTrigger } from "@/components/feedback/feedback-trigger";
import { CurrentThemeLabel } from "@/components/theme";
import { LOCALE_INFO, localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getLocale, getT } from "@/i18n/server";
import { profileStatsOrNull } from "@/lib/data/catalogue";
import { getUnread } from "@/lib/data/conversations";
import { requireUser } from "@/lib/data/session";
import { memberSince } from "@/lib/domain";
import { SignOutForm } from "@/components/sign-out-form";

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
  // A failed my_unread read hides the pointer below rather than taking the page down.
  const [sp, stats, unread] = await Promise.all([searchParams, profileStatsOrNull(me.id), getUnread().catch(() => null)]);
  // Loan steps are answered on their cards in Messages; here is only a pointer: the chats where it's
  // your move (my_unread's needs_you, the same rule as the list's "Your move" badge, S8).
  const yourMove = unread?.needsYou ?? 0;

  return (
    <div className="space-y-10">
      {sp.password === "updated" && (
        <p role="status" className="rounded-lg bg-secondary p-3 font-medium text-secondary-foreground">
          {t("Your password has been updated.")}
        </p>
      )}
      <BodyHeader className="flex flex-wrap items-center gap-5">
        <MemberAvatar size="xl" />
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
          <BodyHeaderButton asChild variant="outline" size="sm" short={t.ctx("body header short", "Settings")}>
            <Link href="/settings">
              <Settings aria-hidden />
              {t("Account settings")}
            </Link>
          </BodyHeaderButton>
        </div>
      </BodyHeader>

      <MeLinks />

      {stats && <ProfileStatsGrid stats={stats} />}

      {yourMove > 0 && (
        <Link
          href="/messages"
          className="flex min-h-14 items-center gap-3 rounded-xl bg-secondary p-4 font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <MessageSquare aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 flex-1">{t.plural(yourMove, "Your move in {count} chat", "Your move in {count} chats")}</span>
          <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
        </Link>
      )}

      {/* Listings and loans out moved to the Lending tab. */}
      <div className={FLAT_LIST}>
        <Link href="/lending" className={FLAT_ROW}>
          <Handshake aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">{t("Lending")}</span>
            <span className="block text-sm text-muted-foreground">{t("Your listings, and what you have lent out")}</span>
          </span>
          <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
        </Link>
      </div>
    </div>
  );
}

// Phone-only entries (docs/copy-en.md 18.3): the "Me" tab is the way to the
// queue, account settings, appearance and the language (Messages has its own
// tab; wider screens have the account menu and the footer).
async function MeLinks() {
  const t = await getT();
  const info = LOCALE_INFO[t.locale];
  const row = FLAT_ROW;
  return (
    <nav aria-label={t("Your account")} className={`${FLAT_LIST} md:hidden`}>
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
          <span className="block font-semibold">{t("Account settings")}</span>
          <span className="block text-sm text-muted-foreground">{t("Profile and account")}</span>
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
      </Link>
      {/* The theme's own page (/appearance, public like /language); the subline is the current choice. */}
      <Link href="/appearance" className={row}>
        <SunMoon aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{t("Appearance")}</span>
          <CurrentThemeLabel className="block text-sm text-muted-foreground" />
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
      {/* A full page load after signing out, so no chat stays mounted for the next person (D27). */}
      <SignOutForm>
        <button type="submit" className={row}>
          <LogOut aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
          <span className="flex-1 font-semibold">{t("Sign out")}</span>
        </button>
      </SignOutForm>
    </nav>
  );
}
