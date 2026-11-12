import { Suspense } from "react";
import { ChevronRight, MessageSquare } from "lucide-react";
import type { Metadata } from "next";
import { SaveLastSeen } from "@/components/last-seen/core";
import { MeLastSeen } from "@/components/last-seen/me";
import { MeView, meCopy } from "@/components/last-seen/me-view";
import { TopBar } from "@/components/mobile/top-bar";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getLocale, getT } from "@/i18n/server";
import { profileStatsOrNull } from "@/lib/data/catalogue";
import { getUnread } from "@/lib/data/conversations";
import { requireUser } from "@/lib/data/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Profile"), alternates: await alternates("/profile") };
}

// Private (proxy.ts redirects signed-out visitors). Everything below reads the
// session, so it streams in behind one boundary. While it loads, this device's
// last-seen copy of the page shows, dimmed (components/last-seen; part C of
// docs/next-batch-plan.md): on screen the fallback is empty, with "Loading…"
// for screen readers.
export default async function ProfilePage({ searchParams }: PageProps<"/[locale]/profile">) {
  const t = await getT();
  return (
    <>
      {/* Phones: opened from the top bar's Me button, so a back-bar page with no bottom nav (plan D). */}
      <TopBar back fallback="/" />
      <div data-last-seen-scope="">
        <Suspense fallback={<p className="sr-only">{t("Loading…")}</p>}>
          <MyProfile searchParams={searchParams} />
        </Suspense>
        <MeLastSeen />
      </div>
    </>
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
  const view = meCopy(me, stats);

  return (
    <div data-last-seen-fresh="" className="space-y-10">
      <SaveLastSeen page="me" data={view} />
      <MeView
        t={t}
        me={view}
        id={me.id}
        notice={
          sp.password === "updated" && (
            <p role="status" className="rounded-lg bg-secondary p-3 font-medium text-secondary-foreground">
              {t("Your password has been updated.")}
            </p>
          )
        }
        yourMove={
          yourMove > 0 && (
            <Link
              href="/messages"
              className="flex min-h-14 items-center gap-3 rounded-xl bg-secondary p-4 font-semibold text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <MessageSquare aria-hidden className="size-5 shrink-0" />
              <span className="min-w-0 flex-1">{t.plural(yourMove, "Your move in {count} chat", "Your move in {count} chats")}</span>
              <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
            </Link>
          )
        }
      />
    </div>
  );
}
