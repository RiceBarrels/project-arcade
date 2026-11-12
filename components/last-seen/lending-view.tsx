import type { ReactNode } from "react";
import { EmptyQueueIllustration } from "@/components/illustrations";
import { LOAN_OPEN, LOAN_STATUS_LABEL } from "@/components/messages/types";
import { MyListings, type MyListing } from "@/components/my-listings";
import { ReturnTimeLine } from "@/components/request-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Translator } from "@/i18n/core";
import { Link } from "@/i18n/link";
import { isPhotoPath, type ItemStatus } from "@/lib/domain";

/*
 * The Lending page's content under its header (app/[locale]/lending/page.tsx), shared by the page and
 * its last-seen copy (docs/next-batch-plan.md, part C). It takes `t` and never calls getT. Heading ids
 * come with a prefix (`ids`), since the copy and the page can be in the document together.
 */

/** A loan in progress as the page shows it. The copy has only `status` and `title`. */
export type LendingLoan = {
  status: "approved" | "handed_off";
  /** null: the item was deleted. */
  title: string | null;
  /** The page only: the loan's chat, the borrower (null: a deleted account) and the return time. */
  id?: string;
  borrower?: { id: string; name: string } | null;
  due?: { at: string | null; agreed: boolean };
};

/**
 * What the device keeps of Lending: each loan's stage and item title; each listing's title, category,
 * first photo path and status. No loan, item or borrower ids, no borrower names, no return times.
 */
export type LendingCopy = {
  loans: { status: "approved" | "handed_off"; title: string | null }[];
  listings: { title: string; category: string; photo: string | null; status: ItemStatus }[];
};

export function lendingCopy(loans: LendingLoan[], listings: MyListing[]): LendingCopy {
  return {
    loans: loans.map((l) => ({ status: l.status, title: l.title })),
    listings: listings.map((i) => ({ title: i.title, category: i.category, photo: i.photos.find(isPhotoPath) ?? null, status: i.status })),
  };
}

/** The copy's listings in MyListings' shape (no ids: MyListings renders them without links or actions). */
export const copyListings = (c: LendingCopy): MyListing[] =>
  c.listings.map((i) => ({ id: "", title: i.title, category: i.category, photos: i.photo ? [i.photo] : [], status: i.status, openLoan: false }));

export function LendingView({ t, loans, listings, ids, copy = false }: { t: Translator; loans: LendingLoan[]; listings: MyListing[]; ids: string; copy?: boolean }) {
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
            <section aria-labelledby={`${ids}-ready-heading`} className="space-y-4">
              <h2 id={`${ids}-ready-heading`} className="text-2xl font-bold">
                {t("Ready to hand over")}
              </h2>
              <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2">
                {ready.map((loan, i) => (
                  <li key={loan.id ?? i}>
                    <LoanCard loan={loan} t={t} action={t("Open in Messages")}>
                      <p>{t("Agree the return time and the handoff in Messages, then mark it as handed off there.")}</p>
                    </LoanCard>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby={`${ids}-out-heading`} className="space-y-4">
            <h2 id={`${ids}-out-heading`} className="text-2xl font-bold">
              {t("Out on loan")}
            </h2>
            {out.length === 0 ? (
              <p className="font-medium">{t("Nothing of yours is out right now.")}</p>
            ) : (
              <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2">
                {out.map((loan, i) => (
                  <li key={loan.id ?? i}>
                    <LoanCard loan={loan} t={t} action={t("Check it in Messages")} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <MyListings items={listings} copy={copy} ids={ids} />
    </>
  );
}

/**
 * One of your loans in progress (approved, or out); its steps happen on its cards in the chat. Flat: no
 * card around it. Without an id (the copy): the borrower is a placeholder, the return time keeps its
 * place hidden, and the button is a disabled look-alike.
 */
function LoanCard({ loan, t, action, children }: { loan: LendingLoan; t: Translator; action: string; children?: ReactNode }) {
  const item = loan.title ?? t("(deleted item)");
  const page = loan.id !== undefined;
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Badge variant={LOAN_OPEN.includes(loan.status) ? "default" : "secondary"} className="w-fit">
          {t(LOAN_STATUS_LABEL[loan.status])}
        </Badge>
        {!page ? (
          <div className="flex flex-wrap items-center gap-x-2 text-base font-bold">
            <bdi>{item}</bdi>
            <Skeleton className="h-4 w-24" />
          </div>
        ) : (
          <p className="text-base font-bold">
            {loan.borrower
              ? t.rich("{item}, for {name}", {
                  item,
                  name: (
                    <Link href={`/profile/${loan.borrower.id}`} className="font-bold underline underline-offset-4">
                      <bdi>{loan.borrower.name}</bdi>
                    </Link>
                  ),
                })
              : t("{item}, for a deleted account", { item })}
          </p>
        )}
      </div>
      <div className="space-y-1 text-sm">
        <p className={`font-bold ${page ? "" : "invisible"}`} aria-hidden={!page || undefined}>
          {page && loan.due ? <ReturnTimeLine dueAt={loan.due.at} agreed={loan.due.agreed} zone /> : "\u00a0"}
        </p>
        {children}
      </div>
      {page ? (
        <Button asChild variant="outline">
          <Link href={`/messages/${loan.id}`}>{action}</Link>
        </Button>
      ) : (
        <Button variant="outline" disabled>
          {action}
        </Button>
      )}
    </div>
  );
}
