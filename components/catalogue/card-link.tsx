"use client";

import { useContext } from "react";
import { useRouter } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { PositionOrder } from "./distance-badge";

/**
 * An item card's link (components/item-card.tsx). Where the cards' order comes
 * from the visitor's position (PositionOrder: Near you, Nearest), it doesn't
 * prefetch as it comes into view: the pages loaded would follow that order, a
 * hint of where the visitor is (privacy page). A pointer over it or a touch
 * still loads its page ahead, as any link's does (a link with prefetch off
 * wouldn't), so the tap is as quick. Elsewhere it is the plain Link.
 */
export function CardLink({ href, onMouseEnter, onTouchStart, ...props }: React.ComponentProps<typeof Link> & { href: string }) {
  const ordered = useContext(PositionOrder);
  const router = useRouter();
  if (!ordered) return <Link href={href} onMouseEnter={onMouseEnter} onTouchStart={onTouchStart} {...props} />;
  return (
    <Link
      href={href}
      {...props}
      prefetch={false}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        router.prefetch(href);
      }}
      onTouchStart={(e) => {
        onTouchStart?.(e);
        router.prefetch(href);
      }}
    />
  );
}
