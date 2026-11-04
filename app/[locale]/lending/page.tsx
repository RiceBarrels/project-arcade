import { Suspense } from "react";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { BodyHeader, BodyHeaderButton, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { EmptyQueueIllustration } from "@/components/illustrations";
import { LoanStatusBadge } from "@/components/messages/loan-status-badge";
import { MyListings } from "@/components/my-listings";
import { ReturnTimeLine } from "@/components/request-form";
import { ReturnCheck } from "@/components/return-check";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Translator } from "@/i18n/core";
import { localePath } from "@/i18n/config";
import { Link } from "@/i18n/link";
import { alternates, getT } from "@/i18n/server";
import { getLentLoans, getMyItems, type LoanWithParties } from "@/lib/data/me";
import { requireUser } from "@/lib/data/session";
import { damageLabel, listedReturnTime } from "@/lib/domain";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Lending"), alternates: await alternates("/lending") };
}

// The lender's tab (private, proxy.ts): what is out on loan now, what is
// approved and waiting for the handoff, and the person's own listings. Listing
// a new item is its child page, /lending/new. Answering requests and the
// handoff itself happen on the loan's thread (/messages/<loanId>).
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
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-muted p-6 text-center">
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
              <ul className="grid gap-4 md:grid-cols-2">
                {ready.map((loan) => (
                  <li key={loan.id}>
                    <ReadyCard loan={loan} t={t} />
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
              <ul className="grid gap-4 md:grid-cols-2">
                {out.map((loan) => (
                  <li key={loan.id} className="space-y-2">
                    <ReturnCheck
                      loanId={loan.id}
                      itemTitle={loan.item?.title ?? t("(deleted item)")}
                      borrowerName={loan.borrower?.display_name ?? t("Deleted account")}
                      borrowerId={loan.borrower?.id ?? null}
                      amountLabel={damageLabel(loan, t)}
                      damageWaived={loan.damage_waived}
                      dueAt={listedReturnTime(loan).at}
                      dueAgreed={listedReturnTime(loan).agreed}
                    />
                    <Link href={`/messages/${loan.id}`} className="inline-flex items-center text-sm font-bold underline underline-offset-4">
                      {t("Messages")}
                    </Link>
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

/** Approved, not handed over yet: agreeing the return time and the handoff happen on the loan's thread. */
function ReadyCard({ loan, t }: { loan: LoanWithParties; t: Translator }) {
  const item = loan.item?.title ?? t("(deleted item)");
  return (
    <Card>
      <CardHeader>
        <LoanStatusBadge status={loan.status} className="w-fit" />
        <CardTitle className="text-base font-bold">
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
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        <p className="font-bold">
          <ReturnTimeLine dueAt={listedReturnTime(loan).at} agreed={listedReturnTime(loan).agreed} zone />
        </p>
        <p>{t("Agree the return time and the handoff in Messages, then mark it as handed off there.")}</p>
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline">
          <Link href={`/messages/${loan.id}`}>{t("Open the request")}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
