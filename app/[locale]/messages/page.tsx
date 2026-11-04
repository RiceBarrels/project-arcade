import { Suspense } from "react";
import type { Metadata } from "next";
import { ChevronRight, MessageSquare } from "lucide-react";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { CategoryArtwork, EmptyQueueIllustration } from "@/components/illustrations";
import { LoanStatusBadge } from "@/components/messages/loan-status-badge";
import { DELETED_ACCOUNT, DELETED_ITEM } from "@/components/messages/types";
import type { Translator } from "@/i18n/core";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getT } from "@/i18n/server";
import { WaitingOffers } from "@/components/incoming-requests";
import { ReturnTimeLine } from "@/components/request-form";
import { getMyConversations, getOffersOnMyItems, type LoanWithParties } from "@/lib/data/me";
import { getLoanItemTitles } from "@/lib/data/messages";
import { requireUser } from "@/lib/data/session";
import { listedReturnTime, proposalWaitingFor } from "@/lib/domain";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Messages"), alternates: await alternates("/messages") };
}

function otherParty(loan: LoanWithParties, myId: string) {
  return loan.lender_id === myId ? loan.borrower : loan.lender;
}

function itemTitle(loan: LoanWithParties, snapshots: Map<string, string>, t: Translator) {
  // item_title is the snapshot added in supabase/05 (kept when the item is deleted
  // or hidden); until 05 runs the map is empty and the joined item is used.
  return snapshots.get(loan.id) ?? loan.item?.title ?? t(DELETED_ITEM);
}

async function Conversations() {
  const t = await getT();
  const user = await requireUser(localePath("/messages", t.locale));
  const [loans, offers] = await Promise.all([getMyConversations(user.id), getOffersOnMyItems(user.id)]);
  const snapshots = await getLoanItemTitles(loans.map((l) => l.id));
  // An offer whose person already asked for the item shows as their request instead (skip_offer refuses it).
  const asked = new Set(
    loans.filter((l) => l.status === "requested" && l.lender_id === user.id).map((l) => `${l.item_id}|${l.borrower_id}`),
  );
  const waitingOffers = offers.filter((o) => !(o.person && asked.has(`${o.item.id}|${o.person.id}`)));

  return (
    <div className="space-y-8">
      {loans.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed bg-muted p-6 text-center">
          <EmptyQueueIllustration className="h-auto w-full max-w-64" />
          <p className="font-semibold">{t("No conversations yet. Requests you send or get show up here.")}</p>
        </div>
      ) : (
        <ConversationList loans={loans} snapshots={snapshots} myId={user.id} t={t} />
      )}
      {/* Lender side: offers to the next person in line that nobody answered yet. */}
      {waitingOffers.length > 0 && (
        <WaitingOffers
          offers={waitingOffers.map((o) => ({
            entryId: o.entryId,
            itemTitle: o.item.title,
            personName: o.person?.display_name ?? null,
            offeredAt: o.offeredAt,
          }))}
        />
      )}
    </div>
  );
}

function ConversationList({
  loans,
  snapshots,
  myId,
  t,
}: {
  loans: LoanWithParties[];
  snapshots: Map<string, string>;
  myId: string;
  t: Translator;
}) {
  return (
    <ul className="space-y-3">
      {loans.map((loan) => {
        const other = otherParty(loan, myId);
        const name = other?.display_name ?? t(DELETED_ACCOUNT);
        const title = itemTitle(loan, snapshots, t);
        // The return time is proposed when the request is approved.
        const timed = loan.status === "approved" || loan.status === "handed_off";
        // The agreed time when there is one, otherwise the proposal (supabase/18).
        const due = listedReturnTime(loan);
        return (
          <li key={loan.id}>
            <Link
              href={`/messages/${loan.id}`}
              className="press-surface flex min-h-16 items-center gap-4 rounded-xl bg-card p-3 text-card-foreground ring-1 ring-foreground/10 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
            >
              {loan.item ? (
                <CategoryArtwork slug={loan.item.category} className="size-14 shrink-0 rounded-lg border p-1" />
              ) : (
                <span className="flex size-14 shrink-0 items-center justify-center rounded-lg border bg-muted">
                  <MessageSquare aria-hidden className="size-6" />
                </span>
              )}
              <span className="min-w-0 flex-1 space-y-1">
                <span className="block font-semibold break-words">
                  {other
                    ? t.rich("{name} about {item}", { name: <bdi>{name}</bdi>, item: title })
                    : t("Deleted account about {item}", { item: title })}
                </span>
                <span dir="auto" className="block text-sm font-medium break-words ltr:text-left rtl:text-right">
                  {title}
                </span>
                {/* A request has no messages yet: say what it waits for instead. */}
                {loan.status === "requested" && (
                  <span className="block text-sm font-medium">
                    {loan.lender_id === myId ? t("Waiting for your answer") : t("Waiting for the lender's answer")}
                  </span>
                )}
                {timed && (
                  <span className="block text-sm font-medium">
                    <ReturnTimeLine dueAt={due.at} agreed={due.agreed} />
                  </span>
                )}
                {/* The other person proposed a (new) time: it waits for this viewer to accept or answer it. */}
                {timed && proposalWaitingFor(loan, myId) && (
                  <span className="block text-sm font-medium">{t("Waiting for your answer")}</span>
                )}
                <LoanStatusBadge status={loan.status} />
              </span>
              <ChevronRight aria-hidden className="size-5 shrink-0 rtl:-scale-x-100" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ListFallback() {
  return (
    <div className="space-y-3" aria-hidden>
      {[0, 1].map((i) => (
        <div key={i} className="h-24 rounded-xl bg-muted" />
      ))}
    </div>
  );
}

export default async function MessagesPage() {
  const t = await getT();
  return (
    <div className="space-y-6">
      <BodyHeader>
        <BodyHeaderTitle>{t("Messages")}</BodyHeaderTitle>
        <BodyHeaderDescription>{t("One conversation per loan. Use it to agree a time and place for the handoff.")}</BodyHeaderDescription>
      </BodyHeader>

      <Suspense fallback={<ListFallback />}>
        <Conversations />
      </Suspense>

      <section
        aria-labelledby="preview-conversation-heading"
        className="space-y-2 rounded-xl bg-secondary p-4 text-secondary-foreground sm:p-5"
      >
        <h2 id="preview-conversation-heading" className="text-xl font-bold">
          {t("Preview: sample conversation")}
        </h2>
        <p className="text-sm font-medium">
          {t("Uses sample data, so you can see how messaging will look. Nothing in it is real.")}
        </p>
        <Link
          href="/messages/preview"
          className="inline-flex items-center gap-1 font-semibold underline underline-offset-4"
        >
          {t("Open the sample conversation")} <ChevronRight aria-hidden className="size-4 rtl:-scale-x-100" />
        </Link>
      </section>
    </div>
  );
}
