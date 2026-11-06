"use client";

import { Badge } from "@/components/ui/badge";
import { useT } from "@/i18n/client";
import { useUnread } from "@/lib/messages/use-unread";
import { cn } from "@/lib/utils";
import type { UnreadSummary } from "./types";

/** A chat row's unread count: "9+" above 9; screen readers hear "{count} unread". */
export function UnreadBadge({ count, className }: { count: number; className?: string }) {
  const t = useT();
  return (
    <Badge data-slot="unread-badge" className={className}>
      <span aria-hidden>{count > 9 ? t("{count}+", { count: t.number(9) }) : t.number(count)}</span>
      <span className="sr-only">{t.plural(count, "{count} unread", "{count} unread")}</span>
    </Badge>
  );
}

/** The chats that need you: unread messages or "Your move" (my_unread's needs_you), each chat once. */
export function chatsNeedingYou(summary: UnreadSummary) {
  let count = 0;
  for (const c of Object.values(summary.conversations)) if (c.unread > 0 || c.needsYou) count++;
  return count;
}

/** The number of chats that need you (chatsNeedingYou), or 0 (signed out, not read yet). */
function useNeedsYou() {
  const unread = useUnread();
  return unread ? chatsNeedingYou(unread) : 0;
}

/** What screen readers hear for the badge: "{count} chats need your attention" (copy-en 39.1). */
function NeedsYouText({ count }: { count: number }) {
  const t = useT();
  return <span className="sr-only">{t.plural(count, "{count} chat needs your attention", "{count} chats need your attention")}</span>;
}

/**
 * The Messages tab's and the header link's badge (owner, round 4): red, the
 * number of chats that need you (chatsNeedingYou), "9+" above 9. The
 * destructive Badge as a solid fill, like the default badge it replaces (the
 * variant's own tint is see-through over the tab icon): the theme's
 * destructive and destructive-foreground, light and dark. Nothing for a
 * visitor who isn't signed in, until the counts are read, or when no chat
 * needs you (lib/messages/use-unread.ts). Screen readers hear the count after
 * the link's name ("Messages, 3 chats need your attention"): inside the badge
 * where it comes after the name (the header link); with `spoken={false}`
 * the badge is only seen, and NeedsYouSpoken says it after the label (the
 * phone tab, whose badge sits in the icon, before the label).
 */
export function NeedsYouBadge({ className, spoken = true }: { className?: string; spoken?: boolean }) {
  const t = useT();
  const count = useNeedsYou();
  if (count === 0) return null;
  return (
    <Badge
      data-slot="unread-badge"
      variant="destructive"
      aria-hidden={spoken ? undefined : true}
      className={cn("bg-destructive text-destructive-foreground dark:bg-destructive", className)}
    >
      <span aria-hidden>{count > 9 ? t("{count}+", { count: t.number(9) }) : t.number(count)}</span>
      {spoken && <NeedsYouText count={count} />}
    </Badge>
  );
}

/** NeedsYouBadge's screen-reader sentence on its own, for after the link's label (the phone tab). */
export function NeedsYouSpoken() {
  const count = useNeedsYou();
  return count > 0 ? <NeedsYouText count={count} /> : null;
}
