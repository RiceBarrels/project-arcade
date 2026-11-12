"use client";

import { useParams } from "next/navigation";
import { LastSeen } from "@/components/last-seen/core";
import { ItemView, itemCopySlots, type ItemCopy } from "@/components/last-seen/item-view";

/**
 * The item page's last-seen copy. Wrap it in <Suspense fallback={null}>: the item's id is a runtime
 * param, so useParams waits for the request when the page is prerendered (during a client navigation
 * it's there at once, and always the new page's, unlike location during that render).
 */
export function ItemLastSeen() {
  const { id } = useParams<{ id: string }>();
  return (
    <LastSeen<ItemCopy>
      page="item"
      itemId={id}
      render={(item, t) => <ItemView t={t} item={item} slots={itemCopySlots(t, item)} ids="seen-item" copy />}
    />
  );
}
