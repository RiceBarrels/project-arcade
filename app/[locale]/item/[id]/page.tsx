import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { SaveLastSeen } from "@/components/last-seen/core";
import { ItemLastSeen } from "@/components/last-seen/item";
import { ItemSpotMap } from "@/components/item-spot-map";
import { ItemView, LenderRow, ReturnRow, areaSize, itemCopy } from "@/components/last-seen/item-view";
import { ReportButton } from "@/components/report-button";
import { ExpectedBack, MyRequest, RequestForm } from "@/components/request-form";
import { HashArrival } from "@/components/hash-arrival";
import { StatusBadge } from "@/components/status-badge";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getT } from "@/i18n/server";
import { getItem, getProfile, itemReturnTime, profileStatsOrNull } from "@/lib/data/catalogue";
import { getCurrentUser, getCurrentUserOrUnknown } from "@/lib/data/session";
import { exactSpot } from "@/lib/data/spots";
import { damageLabel, type ItemWithQueue } from "@/lib/domain";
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
// While it loads, a member's device shows its last-seen copy of this item,
// dimmed (components/last-seen; part C of docs/next-batch-plan.md): on screen
// the fallback is empty, with "Loading…" for screen readers.
export default async function ItemPage({ params }: PageProps<"/[locale]/item/[id]">) {
  const t = await getT();
  return (
    <>
      <HashArrival />
      <div data-last-seen-scope="">
        <Suspense
          fallback={
            <>
              <TopBar back fallback="/" />
              <p className="sr-only">{t("Loading…")}</p>
            </>
          }
        >
          <ItemContent params={params} />
        </Suspense>
        <Suspense fallback={null}>
          <ItemLastSeen />
        </Suspense>
      </div>
    </>
  );
}

async function ItemContent({ params }: { params: PageProps<"/[locale]/item/[id]">["params"] }) {
  const { id } = await params;
  const item = await getItem(id);
  if (!item) notFound(); // proxy.ts already 404s unknown ids before rendering
  const [lender, lenderStats, t] = await Promise.all([getProfile(item.owner_id), profileStatsOrNull(item.owner_id), getT()]);
  const inLine = item.queue_length;
  const damage = damageLabel(item, t);
  const view = itemCopy(item);

  return (
    <div data-last-seen-fresh="">
      <TopBar back fallback="/" />
      {/* Only an item anyone can see is kept (a hidden one is visible to its owner alone). */}
      {item.status !== "hidden" && <SaveLastSeen page="item" itemId={item.id} data={view} />}
      <ItemView
        t={t}
        item={view}
        ids="item"
        slots={{
          badge: <StatusBadge status={item.status} inLine={inLine} />,
          returnNote: (
            <Suspense fallback={null}>
              <ReturnTimeNote itemId={item.id} />
            </Suspense>
          ),
          queueText: (
            <>
              {inLine > 0
                ? t.plural(inLine, "{count} person in line.", "{count} people in line.")
                : item.status === "available"
                  ? t("Nobody in line. Request it and you're first.")
                  : t("On loan. Join the queue and you're first when it's back.")}
              <Suspense fallback={null}>
                <MyPlace itemId={item.id} inLine={inLine} />
              </Suspense>
            </>
          ),
          lender: lender && (
            <LenderRow>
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
            </LenderRow>
          ),
          reportListing: <ReportButton target="listing" targetId={item.id} />,
          areaDetail: view.area && (
            <Suspense fallback={<p className="text-sm">{areaSize(t, view.area.wide)}</p>}>
              <MeetingSpot itemId={item.id} wide={view.area.wide} />
            </Suspense>
          ),
          request: (
            <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-muted" aria-hidden />}>
              <RequestArea item={item} lenderName={lender?.display_name ?? null} />
            </Suspense>
          ),
        }}
      />

      <Suspense fallback={null}>
        <StickyRequestBar item={item} damage={damage} />
      </Suspense>
    </div>
  );
}

/**
 * The meeting area's detail: for a signed-in member the exact spot on a map (supabase/31, owner
 * 2026-12-20), else (and before 31, or without a spot) the public area's size.
 */
async function MeetingSpot({ itemId, wide }: { itemId: string; wide: boolean }) {
  const [spot, t] = await Promise.all([exactSpot(itemId).catch(() => null), getT()]);
  if (!spot) return <p className="text-sm">{areaSize(t, wide)}</p>;
  return (
    <ItemSpotMap
      lat={spot.lat}
      lng={spot.lng}
      label={t("Map of the exact meeting spot")}
      caption={t("The pin is the exact meeting spot. Only signed-in members see it.")}
    />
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
    <ReturnRow>
      <ExpectedBack dueAt={due.due_at} agreed={due.agreed} />
    </ReturnRow>
  );
}

async function MyPlace({ itemId, inLine }: { itemId: string; inLine: number }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const [pos, t] = await Promise.all([myQueuePosition(itemId), getT()]);
  return pos ? <strong> {t("You're #{pos} of {total}.", { pos, total: inLine })}</strong> : null;
}

async function RequestArea({ item, lenderName }: { item: ItemWithQueue; lenderName: string | null }) {
  const [user, t] = await Promise.all([getCurrentUserOrUnknown(), getT()]);
  // Who is asking can't be told now (Auth unreachable, or the read failed): no box rather than "Sign in".
  if (user === undefined) return null;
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
  const [user, t] = await Promise.all([getCurrentUserOrUnknown(), getT()]);
  if (user === undefined) return null;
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
