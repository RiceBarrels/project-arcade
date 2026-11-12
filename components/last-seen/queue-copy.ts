import type { QueueRow } from "@/components/queue-list";

/*
 * What the device keeps of My queue (docs/next-batch-plan.md, part C, S3 ii): an explicit projection,
 * never the rows QueueList gets (their item is the whole listing, with its approximate coordinates,
 * owner and damage terms). Per entry: its stage, and the item's title and category. No entry or item
 * ids, no place in line, no line length, no time left on an offer. Shared (not "use client"), so the
 * page calls it on the server.
 */
export type QueueCopy = {
  rows: { stage: "claimed" | "offered" | "expired" | "waiting"; title: string; category: string }[];
};

/** The stage as the list shows it: an open offer, a lapsed one (shown as time's up), claimed, or waiting. */
export function queueCopy(rows: QueueRow[]): QueueCopy {
  return {
    rows: rows.map((r) => ({
      stage: r.claimed
        ? "claimed"
        : r.status === "offered" && r.msLeft !== null && r.msLeft > 0
          ? "offered"
          : r.status === "expired" || r.status === "offered"
            ? "expired"
            : "waiting",
      title: r.item.title,
      category: r.item.category,
    })),
  };
}
