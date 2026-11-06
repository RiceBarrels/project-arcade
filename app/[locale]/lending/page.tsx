import { Suspense } from "react";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { BodyHeader, BodyHeaderButton, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { EmptyQueueIllustration } from "@/components/illustrations";
import { LoanStatusBadge } from "@/components/messages/loan-status-badge";
import { MyListings } from "@/components/my-listings";
import { ReturnTimeLine } from "@/components/request-form";
import { Button } from "@/components/ui/button";
import type { Translator } from "@/i18n/core";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getT } from "@/i18n/server";
import { getLentLoans, getMyItems, type LoanWithParties } from "@/lib/data/me";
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
      <Suspense fallback={<p className="font-bold">{t("Loading…")}</p>}>
        <LendingContent />
      </Suspense>
    </div>
  );
}

async function LendingContent() {
  const t = await getT();
  const me = await requireUser(localePath("/lending", t.locale));
  const [loans, mine] = await Promise.all([getLentLoans(me.id), getMyItems(me.id)]);
  const ready = loans.filter((l) => l.status === "approved");
  const out = loans.filter((l) => l.status === "handed_off");

  return (
    <>
      {loans.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <EmptyQueueIllustration className="h-auto w-full max-w-64" />
          <p className="font-bold">{t("Nothing of yours is out on loan right now. To lend something, press List your gear.")}</p>
        </div>
      ) : (
        <>
          {ready.length > 0 && (
            <section aria-labelledby="ready-heading" className="space-y-4">
              <h2 id="ready-heading" className="text-2xl font-bold">
                {t("Ready to hand over")}
              </h2>
              <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2">
                {ready.map((loan) => (
                  <li key={loan.id}>
                    <LoanCard loan={loan} t={t} action={t("Open in Messages")}>
                      <p>{t("Agree the return time and the handoff in Messages, then mark it as handed off there.")}</p>
                    </LoanCard>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="out-heading" className="space-y-4">
            <h2 id="out-heading" className="text-2xl font-bold">
              {t("Out on loan")}
            </h2>
            {out.length === 0 ? (
              <p className="font-medium">{t("Nothing of yours is out right now.")}</p>
            ) : (
              <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2">
                {out.map((loan) => (
                  <li key={loan.id}>
                    <LoanCard loan={loan} t={t} action={t("Check it in Messages")} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <MyListings
        items={mine.map((i) => ({ id: i.id, title: i.title, category: i.category, photos: i.photos, status: i.status, openLoan: i.openLoan }))}
      />
    </>
  );
}

/** One of your loans in progress (approved, or out); its steps happen on its cards in the chat. Flat: no card around it. */
function LoanCard({ loan, t, action, children }: { loan: LoanWithParties; t: Translator; action: string; children?: React.ReactNode }) {
  const item = loan.item?.title ?? t("(deleted item)");
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <LoanStatusBadge status={loan.status} className="w-fit" />
        <p className="text-base font-bold">
          {loan.borrower
            ? t.rich("{item}, for {name}", {
                item,
                name: (
                  <Link href={`/profile/${loan.borrower.id}`} className="font-bold underline underline-offset-4">
                    <bdi>{loan.borrower.display_name}</bdi>
                  </Link>
                ),
              })
            : t("{item}, for a deleted account", { item })}
        </p>
      </div>
      <div className="space-y-1 text-sm">
        <p className="font-bold">
          <ReturnTimeLine dueAt={listedReturnTime(loan).at} agreed={listedReturnTime(loan).agreed} zone />
        </p>
        {children}
      </div>
      <Button asChild variant="outline">
        <Link href={`/messages/${loan.id}`}>{action}</Link>
      </Button>
    </div>
  );
}
