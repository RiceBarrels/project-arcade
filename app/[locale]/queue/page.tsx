import { Suspense } from "react";
import type { Metadata } from "next";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { SaveLastSeen } from "@/components/last-seen/core";
import { QueueLastSeen } from "@/components/last-seen/queue";
import { queueCopy } from "@/components/last-seen/queue-copy";
import { TopBar } from "@/components/mobile/top-bar";
import { QueueList, type QueueRow } from "@/components/queue-list";
import { localePath } from "@/i18n/config";
import { alternates, getLocale, getT } from "@/i18n/server";
import { getMyQueue } from "@/lib/data/me";
import { requireUser } from "@/lib/data/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("My queue"), alternates: await alternates("/queue") };
}

export default async function QueuePage() {
  const t = await getT();
  return (
    <div className="space-y-6">
      {/* Phones: opened from Home's queue button or the Me page, so a back-bar page. */}
      <TopBar back fallback="/profile" />
      <BodyHeader>
        <BodyHeaderTitle>{t("My queue")}</BodyHeaderTitle>
        <BodyHeaderDescription>{t("Your place in line for each item. First come, first served.")}</BodyHeaderDescription>
      </BodyHeader>
      {/* While it loads, this device's last-seen copy shows, dimmed (components/last-seen; part C of
          docs/next-batch-plan.md): on screen the fallback is empty, with the loading line for screen readers. */}
      <div data-last-seen-scope="">
        <Suspense fallback={<p className="sr-only">{t("Loading your queue…")}</p>}>
          <MyQueue />
        </Suspense>
        <QueueLastSeen />
      </div>
    </div>
  );
}

async function MyQueue() {
  const user = await requireUser(localePath("/queue", await getLocale()));
  const entries = await getMyQueue(user.id);
  const rows: QueueRow[] = entries.flatMap((q) =>
    q.item
      ? [{
          entryId: q.id,
          item: q.item,
          status: q.status,
          position: q.position,
          lineLength: q.line_length,
          msLeft: q.ms_left,
          claimed: q.claimed,
        }]
      : [],
  );
  // Open offers first, then by place in line, expired last.
  const rank = (r: QueueRow) => (r.status === "offered" ? 0 : r.status === "expired" ? 2 : 1);
  rows.sort((a, b) => rank(a) - rank(b) || (a.position ?? 99) - (b.position ?? 99));
  return (
    <div data-last-seen-fresh="">
      <SaveLastSeen page="queue" data={queueCopy(rows)} />
      <QueueList initial={rows} />
    </div>
  );
}
