"use client";

import { NeedsYouBadge } from "@/components/messages/unread-badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Link } from "@/i18n/link";
import { headerIcon } from "./styles";

/**
 * Header icon link. The label is for screen readers, and a tooltip shows it
 * on hover and focus: written out, the labels don't fit beside the search in
 * the longer languages (ru, es, tl), even at full width. Needs a
 * TooltipProvider above it. `unread`: the Messages link, with the red count
 * of chats that need you on it (plan 4.2, owner round 4; NeedsYouBadge:
 * nothing for a visitor who isn't signed in, or until there are some).
 */
export function HeaderLink({ href, label, icon, unread = false }: { href: string; label: string; icon: React.ReactNode; unread?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link href={href} className={`${headerIcon} relative`}>
          {icon}
          <span className="sr-only">{label}</span>
          {unread && <UnreadCount />}
        </Link>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={6}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

function UnreadCount() {
  return <NeedsYouBadge className="pointer-events-none absolute -end-1.5 -top-1.5" />;
}
