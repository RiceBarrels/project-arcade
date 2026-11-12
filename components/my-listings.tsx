"use client";

import { useRef, useState, useTransition } from "react";
import { deleteListing, setListingStatus } from "@/components/loans/actions";
import type { ActionResult } from "@/components/borrowing/actions";
import { DELETE_BLOCKED, NO_PHOTOS_RELIST, SAVE_ERROR } from "@/components/borrowing/shared";
import { ItemPhoto } from "@/components/item-photo";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter, useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import type { Item } from "@/lib/domain";

// /lending: the owner's listings, taken-down ones included. Take down
// (available -> hidden) and relist (hidden -> available) are the owner's only
// status moves (supabase/11); "on loan" follows the loan. Only listings with
// photos can be relisted (a hidden one without may be a failed-upload draft):
// Edit (/item/<id>/edit) can add photos to it and relist it in one save.
// Delete removes the row, then its photos, and is refused while a request or
// loan is open.
// `copy`: the page's last-seen copy (components/last-seen/lending-view.tsx):
// listings without ids, so no links, and every action disabled. `ids` prefixes
// the heading's id, as the copy and the page can be in the document together.

export type MyListing = Pick<Item, "id" | "title" | "category" | "photos" | "status"> & { openLoan: boolean };

export function MyListings({ items, copy = false, ids = "lending" }: { items: MyListing[]; copy?: boolean; ids?: string }) {
  const t = useT();
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [deleting, setDeleting] = useState<MyListing | null>(null);
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const run = (action: () => Promise<ActionResult>, done: string) => {
    if (pending) return;
    startTransition(async () => {
      const res = await action().catch(() => ({ ok: false as const, error: SAVE_ERROR }));
      setNotice(res.ok ? done : t(res.error));
      if (res.ok) router.refresh();
      headingRef.current?.focus();
    });
  };

  return (
    <section aria-labelledby={`${ids}-my-listings`} className="space-y-4">
      <div className="space-y-1">
        <h2 id={`${ids}-my-listings`} ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">
          {t("Your listings")}
        </h2>
        {items.length > 0 && <p className="text-sm">{t("Taken-down listings are only visible to you. You can relist them any time.")}</p>}
      </div>
      <p role="status" aria-live="polite" className={notice ? "rounded-lg bg-secondary p-3 font-bold text-secondary-foreground" : "sr-only"}>
        {notice}
      </p>
      {items.length === 0 ? (
        <p className="font-medium">
          {t.rich("You haven't listed anything yet. <link>List your gear</link>", {
            link: (c) => (
              <Link href="/lending/new" className="font-bold underline underline-offset-4">
                {c}
              </Link>
            ),
          })}
        </p>
      ) : (
        <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2">
          {items.map((item, i) => (
            <li key={copy ? i : item.id}>
              {/* A flat row (no card): photo, title and status, then the actions. */}
              <div className="space-y-3">
                <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1">
                  <ItemPhoto item={item} sizes="64px" className="row-span-2 size-16 rounded-lg" artClassName="p-1" />
                  <div className="min-w-0 text-base font-bold">
                    {item.status === "hidden" || copy ? (
                      <bdi>{item.title}</bdi>
                    ) : (
                      <Link href={`/item/${item.id}`} className="underline-offset-4 hover:underline">
                        <bdi>{item.title}</bdi>
                      </Link>
                    )}
                  </div>
                  <Badge variant={item.status === "available" ? "default" : "secondary"} className="w-fit">
                    {item.status === "available" ? t("Listed") : item.status === "hidden" ? t("Taken down") : t("On loan")}
                  </Badge>
                </div>
                {item.status === "hidden" && item.photos.length === 0 && (
                  <p className="text-sm">{t(NO_PHOTOS_RELIST)}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {copy ? (
                    <Button variant="outline" disabled>
                      {t("Edit")}
                    </Button>
                  ) : (
                    <Button asChild variant="outline">
                      <Link href={`/item/${item.id}/edit`}>{t("Edit")}</Link>
                    </Button>
                  )}
                  {item.status === "available" && (
                    <Button
                      variant="outline"
                      disabled={pending || copy}
                      onClick={() => run(() => setListingStatus(item.id, "hidden", t.locale), t("Taken down: {title}.", { title: item.title }))}
                    >
                      {t("Take down")}
                    </Button>
                  )}
                  {item.status === "hidden" && item.photos.length > 0 && (
                    <Button
                      disabled={pending || copy}
                      onClick={() => run(() => setListingStatus(item.id, "available", t.locale), t("Relisted: {title}.", { title: item.title }))}
                    >
                      {t("Relist")}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    disabled={pending || copy}
                    onClick={() => {
                      // Same rule as the database (supabase/11): say so before asking to confirm.
                      if (item.openLoan) {
                        setNotice(t(DELETE_BLOCKED));
                        return headingRef.current?.focus();
                      }
                      setDeleting(item);
                    }}
                  >
                    {t("Delete this listing")}
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Delete this listing?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "This deletes {title} and its photos, and anyone waiting in its queue loses their place. This can't be undone. To pause it instead, take it down.",
                { title: deleting?.title ?? "" },
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Go back")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const d = deleting;
                if (d) run(() => deleteListing(d.id, t.locale), t("Deleted: {title}.", { title: d.title }));
              }}
            >
              {t("Delete this listing")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
