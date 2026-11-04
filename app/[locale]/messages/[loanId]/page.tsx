import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import type { LoanCardData } from "@/components/incoming-requests";
import { ThreadView } from "@/components/messages/thread-view";
import { DELETED_ITEM, type ThreadData } from "@/components/messages/types";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getT } from "@/i18n/server";
import { getMeetingPlace, getMessages, getMyListingAddress, getThreadLoan, sameAddress } from "@/lib/data/messages";
import { requireUser } from "@/lib/data/session";
import { damageLabel, isUuid } from "@/lib/domain";
import { PREVIEW_LOAN_ID, previewThread } from "@/lib/mock-messages";
import { TopBar } from "@/components/mobile/top-bar";

type ThreadParams = PageProps<"/[locale]/messages/[loanId]">["params"];

export async function generateMetadata({ params }: { params: ThreadParams }): Promise<Metadata> {
  const [{ loanId }, t] = await Promise.all([params, getT()]);
  return { title: t("Messages"), alternates: await alternates(`/messages/${loanId}`) };
}

// Typed by hand (same shape as PageProps<"/[locale]/messages/[loanId]">) so it type-checks before route types are regenerated.
async function Thread({ params }: { params: ThreadParams }) {
  const [{ loanId }, t] = await Promise.all([params, getT()]);
  const user = await requireUser(localePath(`/messages/${loanId}`, t.locale));

  if (loanId === PREVIEW_LOAN_ID) return <ThreadView thread={previewThread} preview />;

  if (!isUuid(loanId)) notFound();
  const [loan, messages] = await Promise.all([getThreadLoan(loanId, user.id), getMessages(loanId)]);
  if (!loan) notFound();
  // The meeting address (supabase/23): the shared copy while approved or handed off; for the lender,
  // also the listing's current address (what approving shares, and whether an update can be shared).
  const isLender = loan.lender_id === user.id;
  const open = loan.status === "approved" || loan.status === "handed_off";
  const itemId = loan.item?.id;
  const [meetingAddress, listingAddress] = await Promise.all([
    open ? getMeetingPlace(loan.id) : null,
    isLender && itemId && (open || loan.status === "requested") ? getMyListingAddress(itemId) : null,
  ]);

  // The other side: if I'm the lender it's the borrower, otherwise the lender.
  // A null join means that account was deleted.
  const other = loan.lender_id === user.id ? loan.borrower : loan.lender;
  const role = loan.lender_id === user.id ? "lender" : "borrower";
  const card: LoanCardData = {
    loanId: loan.id,
    status: loan.status,
    role,
    itemTitle: loan.item_title ?? loan.item?.title ?? t(DELETED_ITEM),
    other: other ? { id: other.id, name: other.display_name } : null,
    requestedAt: loan.requested_at,
    damage: damageLabel(loan, t),
    // supabase/18: the agreed time and a pending proposal are separate; a null proposer with a proposal is a deleted account.
    due: {
      agreed: loan.due_at,
      proposal: loan.due_proposal_at,
      proposalBy: loan.due_proposal_at === null ? null : loan.due_proposed_by === user.id ? "me" : loan.due_proposed_by === null ? "deleted" : "other",
    },
    ...(isLender && loan.status === "requested" ? { meetingAddress: listingAddress } : {}),
  };
  const thread: ThreadData = {
    loanId: loan.id,
    status: loan.status,
    itemTitle: loan.item_title ?? loan.item?.title ?? t(DELETED_ITEM),
    itemCategory: loan.item?.category ?? null,
    myId: user.id,
    other: other ?? null,
    messages,
    meetingAddress,
    meetingAddressChanged: isLender && meetingAddress !== null && listingAddress !== null && !sameAddress(meetingAddress, listingAddress),
    // A loan approved before its listing had a meeting address: none to update, but one to share now.
    canShareMeetingAddress: isLender && open && meetingAddress === null && listingAddress !== null,
  };
  return <ThreadView thread={thread} card={card} />;
}

function ThreadFallback() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="h-12 w-3/4 rounded-lg border border-border bg-muted" />
      <div className="h-24 rounded-lg border border-border bg-muted" />
      <div className="h-40 rounded-lg border border-dashed border-border bg-muted" />
    </div>
  );
}

export default async function ThreadPage({ params }: { params: ThreadParams }) {
  const t = await getT();
  return (
    <div className="space-y-6">
      <TopBar back fallback="/messages" />
      <Link
        href="/messages"
        className="hidden min-h-10 items-center md:inline-flex gap-1 text-sm font-bold underline underline-offset-4"
      >
        <ChevronLeft aria-hidden className="size-4 rtl:-scale-x-100" /> {t("All messages")}
      </Link>
      <Suspense fallback={<ThreadFallback />}>
        <Thread params={params} />
      </Suspense>
    </div>
  );
}
