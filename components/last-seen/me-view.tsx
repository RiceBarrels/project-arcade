import type { ReactNode } from "react";
import { ChevronRight, Globe, Handshake, ListOrdered, LogOut, Settings, SunMoon, UserRound } from "lucide-react";
import { BodyHeader, BodyHeaderButton, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { displayName } from "@/components/display-name";
import { FeedbackPlaceholder, FeedbackTrigger } from "@/components/feedback/feedback-trigger";
import { FLAT_LIST, FLAT_ROW } from "@/components/flat-list";
import { StaticBodyHeader } from "@/components/last-seen/static-header";
import { MemberAvatar } from "@/components/member-avatar";
import { ProfileStatsView } from "@/components/profile-stats-view";
import { SignOutForm } from "@/components/sign-out-form";
import { CurrentThemeLabel } from "@/components/theme";
import type { Translator } from "@/i18n/core";
import { LOCALE_INFO } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { memberSince, type ProfileStats } from "@/lib/domain";

/*
 * The Me page's body (app/[locale]/profile/page.tsx), shared by the page and its last-seen copy
 * (docs/next-batch-plan.md, part C). It takes `t` and never calls getT. The copy has no links that
 * carry an id and no working controls (its root is inert; the public-profile button and Sign out are
 * disabled look-alikes).
 */

/** What the device keeps of the Me page: the member's own profile and stats. Not their id, not the chats pointer. */
export type MeCopy = {
  name: string;
  city: string | null;
  /** created_at, for "member since". */
  since: string;
  bio: string | null;
  stats: ProfileStats | null;
};

export function meCopy(me: { display_name: string; city: string | null; created_at: string; bio: string | null }, stats: ProfileStats | null): MeCopy {
  return { name: me.display_name, city: me.city, since: me.created_at, bio: me.bio, stats };
}

/**
 * `id`: the member's id, for the public-profile link (the page only). `notice`: the "password updated"
 * line; `yourMove`: the chats pointer (the page only, both).
 */
export function MeView({ t, me, id, notice, yourMove, copy = false }: { t: Translator; me: MeCopy; id?: string; notice?: ReactNode; yourMove?: ReactNode; copy?: boolean }) {
  const Header = copy ? StaticBodyHeader : BodyHeader;
  const publicLabel = (
    <>
      <UserRound aria-hidden />
      {t("See your public profile")}
    </>
  );
  const settingsLabel = (
    <>
      <Settings aria-hidden />
      {t("Account settings")}
    </>
  );
  return (
    <>
      {notice}
      <Header className="flex flex-wrap items-center gap-5">
        <MemberAvatar size="xl" />
        <div className="min-w-0 flex-1">
          <BodyHeaderTitle dir="auto" className="text-3xl break-words ltr:text-left rtl:text-right">
            {displayName(me.name)}
          </BodyHeaderTitle>
          <BodyHeaderDescription className="text-muted-foreground">
            {me.city
              ? t("{city} · member since {date}", { city: me.city, date: memberSince(me.since, t) })
              : t("member since {date}", { date: memberSince(me.since, t) })}
          </BodyHeaderDescription>
          {me.bio && <p dir="auto" className="mt-1 text-sm ltr:text-left rtl:text-right">{me.bio}</p>}
        </div>
        {/* Dock in the phone top bar once scrolled past (body-header.tsx). */}
        <div className="flex flex-wrap gap-2">
          {copy || !id ? (
            <BodyHeaderButton variant="outline" size="sm" disabled>
              {publicLabel}
            </BodyHeaderButton>
          ) : (
            <BodyHeaderButton asChild variant="outline" size="sm" short={t.ctx("body header short", "Public profile")}>
              <Link href={`/profile/${id}`}>{publicLabel}</Link>
            </BodyHeaderButton>
          )}
          <BodyHeaderButton asChild variant="outline" size="sm" short={t.ctx("body header short", "Settings")}>
            <Link href="/settings">{settingsLabel}</Link>
          </BodyHeaderButton>
        </div>
      </Header>

      <MeLinks t={t} copy={copy} />

      {me.stats && <ProfileStatsView stats={me.stats} t={t} />}

      {yourMove}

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
    </>
  );
}

// Phone-only entries (docs/copy-en.md 18.3): the Me page is the way to the
// queue, account settings, appearance and the language (Messages has its own
// tab; wider screens have the account menu and the footer).
function MeLinks({ t, copy }: { t: Translator; copy: boolean }) {
  const info = LOCALE_INFO[t.locale];
  const row = FLAT_ROW;
  const signOut = (
    <>
      <LogOut aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
      <span className="flex-1 font-semibold">{t("Sign out")}</span>
    </>
  );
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
      {copy ? <FeedbackPlaceholder variant="me" /> : <FeedbackTrigger variant="me" signedIn />}
      {copy ? (
        <button type="button" disabled className={row}>
          {signOut}
        </button>
      ) : (
        // A full page load after signing out, so no chat stays mounted for the next person (D27).
        <SignOutForm>
          <button type="submit" className={row}>
            {signOut}
          </button>
        </SignOutForm>
      )}
    </nav>
  );
}
