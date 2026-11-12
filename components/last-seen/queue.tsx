"use client";

import { LastSeen } from "@/components/last-seen/core";
import type { QueueCopy } from "@/components/last-seen/queue-copy";
import { QueueListCopy } from "@/components/queue-list";

/** My queue's last-seen copy (beside its Suspense boundary, inside the scope). */
export function QueueLastSeen() {
  return <LastSeen<QueueCopy> page="queue" render={(c) => <QueueListCopy rows={c.rows} />} />;
}
