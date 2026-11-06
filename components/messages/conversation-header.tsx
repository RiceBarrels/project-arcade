"use client";

import { MemberAvatar } from "@/components/member-avatar";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { DELETED_ACCOUNT, type Person } from "./types";

/**
 * The chat pane's header, md and up (on phones the name is in the back bar,
 * plan 4.2-4.3): the person, linked to their profile, and the person menu
 * (`menu`).
 */
export function ConversationHeader({ other, menu }: { other: Person | null; menu?: React.ReactNode }) {
  const t = useT();
  return (
    <div className="hidden shrink-0 items-center gap-3 px-4 py-2 md:flex">
      <MemberAvatar />
      {other ? (
        <Link href={`/profile/${other.id}`} className="min-w-0 flex-1 truncate font-bold underline-offset-4 hover:underline">
          <bdi dir="auto">{other.display_name}</bdi>
        </Link>
      ) : (
        <span className="min-w-0 flex-1 truncate font-bold">{t(DELETED_ACCOUNT)}</span>
      )}
      {menu}
    </div>
  );
}
