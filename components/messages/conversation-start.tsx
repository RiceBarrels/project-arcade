"use client";

import { ShieldCheck } from "lucide-react";
import { MemberAvatar } from "@/components/member-avatar";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { DELETED_ACCOUNT, type Person } from "./types";

const SAFETY = [
  msg("The other person can't see your email address. Keep chat on the site."),
  msg("Don't share passwords, payment details, or ID numbers in messages."),
  msg("Meet somewhere public if you can."),
  msg("Nobody from project-arcade will ask for your password or a payment here. The site takes no payments."),
];

/**
 * The top of a chat, once its oldest item is loaded (and a new chat before
 * its first message, plan 4.5, 39.2): the person, "This is the start of your
 * chat with {name}." and the safety lines.
 */
export function ConversationStart({ other }: { other: Person | null }) {
  const t = useT();
  const name = other ? <bdi dir="auto">{other.display_name}</bdi> : t(DELETED_ACCOUNT);
  return (
    <div className="flex flex-col items-start gap-3 px-2 pt-6 pb-4">
      <MemberAvatar size="xl" />
      <p className="text-2xl font-bold break-words">{name}</p>
      <p className="font-medium">{t.rich("This is the start of your chat with {name}.", { name })}</p>
      <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
        {SAFETY.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
            {t(line)}
          </li>
        ))}
      </ul>
    </div>
  );
}
