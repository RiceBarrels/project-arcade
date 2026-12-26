"use client";

import { useContext } from "react";
import { useRouter } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { PositionOrder } from "./distance-badge";

/**
 * An item card's link (components/item-card.tsx). It loads the item's page with its content ahead of the
 * tap (owner, 2026-12-21, "use more prefetch"): prefetch={true} asks for the link's own prefetch, which
 * resolves the item id and carries the cached public content (the item, its lender's public profile and
 * stats, its return time, the public area), so the tap shows the whole page at once instead of the bare
 * frame (partialPrefetching: next.config.ts). Who is signed in never goes into it: everything that reads
 * the session (the request box, the queue place, the phone bar, a member's exact spot) awaits connection()
 * first (lib/data/session.ts) and streams in when the page is opened. One request per card in view, once
 * per card (more data and server requests than the shared frame alone; the owner accepted that).
 * Where the cards' order comes from the visitor's position (PositionOrder: Near you, Nearest), it doesn't
 * prefetch as it comes into view: the pages loaded would follow that order, a hint of where the visitor
 * is (privacy page). A pointer over it or a touch loads its page ahead, with the same content, so that
 * tap is as quick (a link with prefetch off wouldn't load anything).
 */
export function CardLink({ href, onMouseEnter, onTouchStart, ...props }: React.ComponentProps<typeof Link> & { href: string }) {
  const ordered = useContext(PositionOrder);
  const router = useRouter();
  if (!ordered) return <Link href={href} prefetch={true} onMouseEnter={onMouseEnter} onTouchStart={onTouchStart} {...props} />;
  return (
    <Link
      href={href}
      {...props}
      prefetch={false}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        router.prefetch(href, { kind: "full" });
      }}
      onTouchStart={(e) => {
        onTouchStart?.(e);
        router.prefetch(href, { kind: "full" });
      }}
    />
  );
}
