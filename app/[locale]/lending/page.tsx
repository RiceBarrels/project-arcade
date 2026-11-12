import { Suspense } from "react";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { BodyHeader, BodyHeaderButton, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { SaveLastSeen } from "@/components/last-seen/core";
import { LendingLastSeen } from "@/components/last-seen/lending";
import { LendingView, lendingCopy, type LendingLoan } from "@/components/last-seen/lending-view";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getT } from "@/i18n/server";
import { getLentLoans, getMyItems } from "@/lib/data/me";
import { requireUser } from "@/lib/data/session";
import { listedReturnTime } from "@/lib/domain";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Lending"), alternates: await alternates("/lending") };
}

// The lender's tab (private, proxy.ts): what is out on loan now, what is
// approved and waiting for the handoff, and the person's own listings. Listing
// a new item is its child page, /lending/new. Every loan step (answering a
// request, the handoff, the return check) happens on the loan's cards in the
// chat: /messages/<loanId> is sent by proxy.ts to that chat, at that loan.
// While the content loads, this device's last-seen copy of it shows, dimmed
// (components/last-seen; part C of docs/next-batch-plan.md): on screen the
// fallback is empty, with "Loading…" for screen readers.
export default async function LendingPage() {
  const t = await getT();
  return (
    <div className="space-y-10">
      <BodyHeader>
        <BodyHeaderTitle>{t("Lending")}</BodyHeaderTitle>
        <BodyHeaderDescription>{t("What you have lent out, and your listings.")}</BodyHeaderDescription>
        <BodyHeaderButton asChild size="lg" short={t.ctx("body header short", "List")}>
          <Link href="/lending/new">
            <Plus aria-hidden />
            {t("List your gear")}
          </Link>
        </BodyHeaderButton>
      </BodyHeader>
      <div data-last-seen-scope="">
        <Suspense fallback={<p className="sr-only">{t("Loading…")}</p>}>
          <LendingContent />
        </Suspense>
        <LendingLastSeen />
      </div>
    </div>
  );
}

async function LendingContent() {
  const t = await getT();
  const me = await requireUser(localePath("/lending", t.locale));
  const [lent, mine] = await Promise.all([getLentLoans(me.id), getMyItems(me.id)]);
  const loans: LendingLoan[] = lent.flatMap((l) =>
    l.status === "approved" || l.status === "handed_off"
      ? [{
          id: l.id,
          status: l.status,
          title: l.item?.title ?? null,
          borrower: l.borrower && { id: l.borrower.id, name: l.borrower.display_name },
          due: listedReturnTime(l),
        }]
      : [],
  );
  const listings = mine.map((i) => ({ id: i.id, title: i.title, category: i.category, photos: i.photos, status: i.status, openLoan: i.openLoan }));

  return (
    <div data-last-seen-fresh="" className="space-y-10">
      <SaveLastSeen page="lending" data={lendingCopy(loans, listings)} />
      <LendingView t={t} loans={loans} listings={listings} ids="lending" />
    </div>
  );
}
