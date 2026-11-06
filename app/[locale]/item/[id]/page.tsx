import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, ListOrdered, MapPin, UserRound } from "lucide-react";
import { BodyHeader, BodyHeaderTitle } from "@/components/body-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/category-icon";
import { ItemPhoto } from "@/components/item-photo";
import { PlaceDataCredit } from "@/components/place-data-credit";
import { ReportButton } from "@/components/report-button";
import { ExpectedBack, MyRequest, RequestForm } from "@/components/request-form";
import { HashArrival } from "@/components/hash-arrival";
import { StatusBadge } from "@/components/status-badge";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getT } from "@/i18n/server";
import { getItem, getProfile, itemReturnTime, profileStatsOrNull } from "@/lib/data/catalogue";
import { getCurrentUser } from "@/lib/data/session";
import { CONDITION_LABEL, damageLabel, feeLabel, getCategory, type ItemWithQueue } from "@/lib/domain";
import { withReturnTime } from "@/lib/data/me";
import { createClient } from "@/lib/supabase/server";
import { TopBar } from "@/components/mobile/top-bar";
import { StickyBarRoom } from "@/components/mobile/sticky-bar-room";

export async function generateMetadata({ params }: PageProps<"/[locale]/item/[id]">): Promise<Metadata> {
  const { id } = await params;
  // Metadata must never take the page down: fall back to a generic title.
  const [item, t] = await Promise.all([getItem(id).catch(() => null), getT()]);
  return { title: item?.title ?? t("Item"), alternates: await alternates(`/item/${id}`) };
}

// Static frame; the item streams in (its id is a runtime param), and the
// viewer-specific parts (request box, queue place, sticky bar) stream in
// behind their own boundaries because they read the session.
// #request (Rejoin in the queue, the phone bar's button) is the request box,
// whatever state it is in; it takes focus when arrived at (HashArrival, which
// waits for it to stream in).
export default async function ItemPage({ params }: PageProps<"/[locale]/item/[id]">) {
  const t = await getT();
  return (
    <>
      <HashArrival />
      <Suspense
        fallback={
          <>
            <TopBar back fallback="/" />
            <p className="font-bold">{t("Loading…")}</p>
          </>
        }
      >
        <ItemContent params={params} />
      </Suspense>
    </>
  );
}

// The info blocks under the description: flat rows, an icon then the text (no card around them).
const INFO_ROW = "flex items-start gap-3";
const INFO_ICON = "mt-0.5 size-5 shrink-0";

async function ItemContent({ params }: { params: PageProps<"/[locale]/item/[id]">["params"] }) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound(); // proxy.ts already 404s unknown ids before rendering
  const [lender, lenderStats, t] = await Promise.all([getProfile(item.owner_id), profileStatsOrNull(item.owner_id), getT()]);
  const category = getCategory(item.category);
  const inLine = item.queue_length;
  const damage = damageLabel(item, t);

  const priceBox = (
    <div className="rounded-lg bg-accent p-4 text-accent-foreground sm:p-5">
      <p className="text-sm font-bold">{t("Damage price")}</p>
      <p className="text-4xl font-bold sm:text-5xl">{damage}</p>
      <p className="mt-2 text-sm font-medium">
        {item.damage_waived
          ? t("The lender has set no charge if this comes back damaged or lost.")
          : t("What you'd owe the lender if this comes back damaged or lost. Settled directly between you two.")}{" "}
        {t("The site doesn't collect or hold any money.")}
      </p>
      <p className="mt-4 font-bold">
        {item.is_free ? t("Free to borrow") : t("Fee: {fee} (paid directly to the lender)", { fee: feeLabel(item, t) })}
      </p>
    </div>
  );

  return (
    <div>
      <TopBar back fallback="/" />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-8">
        <div className="space-y-5">
          <BodyHeader className="gap-y-3">
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={item.status} inLine={inLine} />
              {category && (
                <Badge variant="outline">
                  <CategoryIcon slug={category.slug} /> {t(category.name)}
                </Badge>
              )}
              <Badge variant="outline">{t(CONDITION_LABEL[item.condition])}</Badge>
            </div>
            <BodyHeaderTitle dir="auto" className="text-3xl sm:text-4xl ltr:text-left rtl:text-right">
              {item.title}
            </BodyHeaderTitle>
          </BodyHeader>
          <ItemPhoto
            item={item}
            preload
            sizes="(min-width: 1024px) 640px, 100vw"
            className="aspect-video rounded-lg sm:aspect-[4/3]"
            artClassName="p-4 sm:p-8"
          />
          {/* On phones the price sits right under the photo, above the description. */}
          <div className="lg:hidden">{priceBox}</div>
          {item.description && (
            <p dir="auto" className="whitespace-pre-line text-lg ltr:text-left rtl:text-right">
              {item.description}
            </p>
          )}
          {/* The public area only (docs/copy-en.md 37.3); the exact address comes with approval. */}
          {item.approx ? (
            <section aria-labelledby="meeting-area-title" className={INFO_ROW}>
              <MapPin aria-hidden className={INFO_ICON} />
              <div className="min-w-0 flex-1 space-y-1">
                <h2 id="meeting-area-title" className="font-bold break-words">
                  {t.rich("Meeting area: {area}", { area: <bdi>{item.city}</bdi> })}
                </h2>
                <p className="text-sm">{item.approx.step === 0.05 ? t("Within about 7 km") : t("Within about 1.5 km")}</p>
                <p className="text-sm">{t("The lender shares the exact address after approving your request.")}</p>
                <PlaceDataCredit className="pt-1" />
              </div>
            </section>
          ) : (
            <p className={`${INFO_ROW} font-medium`}>
              <MapPin aria-hidden className={INFO_ICON} />
              {t("Meeting area not set yet")}
            </p>
          )}

          {item.status === "on_loan" && (
            <Suspense fallback={null}>
              <ReturnTimeNote itemId={item.id} />
            </Suspense>
          )}

          <section aria-labelledby="queue-title" className={INFO_ROW}>
            <ListOrdered aria-hidden className={INFO_ICON} />
            <div className="min-w-0 flex-1 space-y-1">
              <h2 id="queue-title" className="font-bold">{t.ctx("item page heading", "Queue")}</h2>
              <p className="text-sm">
                {inLine > 0
                  ? t.plural(inLine, "{count} person in line.", "{count} people in line.")
                  : item.status === "available"
                    ? t("Nobody in line. Request it and you're first.")
                    : t("On loan. Join the queue and you're first when it's back.")}
                <Suspense fallback={null}>
                  <MyPlace itemId={item.id} inLine={inLine} />
                </Suspense>
              </p>
              <p className="text-xs">{t("When it's your turn you have 48 hours to respond before it passes to the next person.")}</p>
            </div>
          </section>

          {lender && (
            <section className={INFO_ROW}>
              <UserRound aria-hidden className={INFO_ICON} />
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold">{t("Lender")}</p>
                  <Link className="inline-flex items-center font-bold underline underline-offset-4" href={`/profile/${lender.id}`}>
                    <bdi>{lender.display_name}</bdi>
                  </Link>
                  {lenderStats && (
                    <p className="text-sm">
                      {t("{returned} returned OK · {damaged} came back damaged", {
                        returned: lenderStats.loans_completed,
                        damaged: lenderStats.loans_damaged,
                      })}
                    </p>
                  )}
                </div>
                <ReportButton target="user" targetId={lender.id} />
              </div>
            </section>
          )}
          <div className="flex items-center gap-3 text-sm">
            <span>{t("Something wrong with this listing?")}</span>
            <ReportButton target="listing" targetId={item.id} />
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-[calc(var(--site-header-h)+1rem)] lg:self-start lg:transition-[top] motion-reduce:transition-none">
          <div className="hidden lg:block">{priceBox}</div>
          <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" aria-hidden />}>
            <RequestArea item={item} lenderName={lender?.display_name ?? null} />
          </Suspense>
        </aside>
      </div>

      <Suspense fallback={null}>
        <StickyRequestBar item={item} damage={damage} />
      </Suspense>
    </div>
  );
}

/** The viewer's place in this item's line (null when signed out, not queued, or not computable yet). */
const myQueuePosition = cache(async (itemId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("queue_position", { p_item: itemId });
  return error || typeof data !== "number" ? null : data;
});

/**
 * The viewer's own unfinished loan for this item, if any (RLS: own loans only;
 * the owner is filtered out by the callers), with its return time from the
 * same row (supabase/18: the agreed time and a pending proposal, and who made
 * it; all null before 18 runs).
 */
const myOpenLoan = cache(async (itemId: string, userId: string) => {
  const supabase = await createClient();
  const { data, error } = await withReturnTime(
    (cols) =>
      supabase
        .from("loans")
        .select(cols)
        .eq("item_id", itemId)
        .eq("borrower_id", userId)
        .in("status", ["requested", "approved", "handed_off"])
        .limit(1),
    "id, status",
  );
  if (error || !data?.length) return null;
  const row = data[0] as unknown as {
    id: string;
    status: "requested" | "approved" | "handed_off";
    due_at?: string | null;
    due_proposal_at?: string | null;
    due_proposed_by?: string | null;
  };
  const proposalAt = row.due_proposal_at ?? null;
  return {
    id: row.id,
    status: row.status,
    agreedAt: row.due_at ?? null,
    proposalAt,
    proposalByMe: proposalAt !== null && row.due_proposed_by === userId,
  };
});

/**
 * When the item is expected back, for everyone and without names
 * (item_return_time). The queue box below stays as it is: no wait
 * estimates. A failed read leaves the note out (the cached read throws, so
 * the next visit asks again).
 */
async function ReturnTimeNote({ itemId }: { itemId: string }) {
  const due = await itemReturnTime(itemId).catch(() => null);
  if (!due) return null;
  return (
    <p className={`${INFO_ROW} font-bold`}>
      <Clock aria-hidden className={INFO_ICON} />
      <span>
        <ExpectedBack dueAt={due.due_at} agreed={due.agreed} />
      </span>
    </p>
  );
}

async function MyPlace({ itemId, inLine }: { itemId: string; inLine: number }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const [pos, t] = await Promise.all([myQueuePosition(itemId), getT()]);
  return pos ? <strong> {t("You're #{pos} of {total}.", { pos, total: inLine })}</strong> : null;
}

async function RequestArea({ item, lenderName }: { item: ItemWithQueue; lenderName: string | null }) {
  const [user, t] = await Promise.all([getCurrentUser(), getT()]);
  const canRequest = item.status === "available" && item.queue_length === 0;
  if (!user) {
    return (
      <div id="request" tabIndex={-1} className="scroll-mt-4 space-y-3">
        <p className="font-bold">{canRequest ? t("Sign in to request this item.") : t("Sign in to join the queue.")}</p>
        <Button asChild size="lg" className="w-full">
          <Link href={`/login?next=${encodeURIComponent(localePath(`/item/${item.id}`, t.locale))}`}>{t("Sign in")}</Link>
        </Button>
      </div>
    );
  }
  const isOwner = user.id === item.owner_id;
  if (isOwner) {
    return (
      <div id="request" tabIndex={-1} className="scroll-mt-4 space-y-3">
        <p className="font-bold">{t("This is your listing. Borrowers will see the request button here.")}</p>
        <Button asChild variant="outline">
          <Link href={`/item/${item.id}/edit`}>{t("Edit listing")}</Link>
        </Button>
      </div>
    );
  }
  const open = await myOpenLoan(item.id, user.id);
  if (open) {
    return (
      <MyRequest loanId={open.id} status={open.status} agreedAt={open.agreedAt} proposalAt={open.proposalAt} proposalByMe={open.proposalByMe} />
    );
  }
  const pos = await myQueuePosition(item.id);
  if (pos) {
    return (
      <div id="request" tabIndex={-1} className="scroll-mt-4">
        <p className="font-bold">{t("You're #{pos} of {total} in line.", { pos, total: item.queue_length })}</p>
        <Button asChild variant="outline" className="mt-3"><Link href="/queue">{t("Go to my queue")}</Link></Button>
      </div>
    );
  }
  return (
    <RequestForm
      itemId={item.id}
      damagePrice={item.damage_price}
      damageWaived={item.damage_waived}
      currency={item.currency}
      canRequest={canRequest}
      isOwner={false}
      meetingArea={item.approx ? item.city : null}
      lenderName={lenderName}
    />
  );
}

// Phone-only bar: price + call to action in reach while scrolling the item.
// On phones the scrolling content area ends above the bottom bar, so bottom-0 sits right on top of it.
// Sticky (not fixed) as the page's last child, so it stops at the end of the
// content and never covers the footer. -mx-4/-mb-8 cancel <main>'s padding.
// Hidden once a request is sent ([data-request-sent] on the form's success state).
async function StickyRequestBar({ item, damage }: { item: ItemWithQueue; damage: string }) {
  const [user, t] = await Promise.all([getCurrentUser(), getT()]);
  if (user?.id === item.owner_id) return null;
  if (user && ((await myQueuePosition(item.id)) || (await myOpenLoan(item.id, user.id)))) return null;
  const canRequest = item.status === "available" && item.queue_length === 0;
  return (
    <div
      data-sticky-bar=""
      className="sticky bottom-0 z-40 -mx-4 -mb-8 mt-8 flex items-center justify-between gap-3 glass px-4 py-3 lg:hidden [body:has([data-request-sent]:not([style*='display:_none']_*))_&]:hidden"
    >
      {/* Its height keeps what is focused or scrolled to clear of it (the scroll padding, globals.css). */}
      <StickyBarRoom />
      {/* The price is never cut off; a long button label wraps instead. */}
      <div className="shrink-0">
        <p className="text-xs font-bold">{t("Damage price")}</p>
        <p className="text-xl font-bold whitespace-nowrap">{damage}</p>
      </div>
      <Button asChild size="lg" className="h-auto min-w-0 py-3 whitespace-normal text-center">
        <a href="#request">{!user ? t("Sign in") : canRequest ? t("Request to borrow") : t("Join the queue")}</a>
      </Button>
    </div>
  );
}
