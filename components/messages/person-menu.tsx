"use client";

import { Ban, EllipsisVertical, Flag, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import type { Person } from "./types";

/**
 * The person menu of a chat (its pane header, and the phone's back bar) and
 * of a profile ("More actions for {name}", never docked: a docked copy can't
 * open a menu, plan D29): View profile (in a chat), Report {name}, Block or
 * Unblock {name}. The dialogs live with whoever renders the menu (they must
 * outlast it): `onReport`, `onBlock`.
 */
export function PersonMenu({
  person,
  blocked,
  profileLink = false,
  onReport,
  onBlock,
}: {
  person: Person;
  /** You have blocked them (the item reads Unblock). */
  blocked: boolean;
  profileLink?: boolean;
  onReport: () => void;
  /** Opens the block (or unblock) confirm. */
  onBlock: () => void;
}) {
  const t = useT();
  const name = <bdi dir="auto">{person.display_name}</bdi>;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" aria-label={t("More actions for {name}", { name: person.display_name })}>
          <EllipsisVertical aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="min-w-48">
        {profileLink && (
          <DropdownMenuItem asChild>
            <Link href={`/profile/${person.id}`}>
              <User aria-hidden /> {t("View profile")}
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={onReport}>
          <Flag aria-hidden /> {t.rich("Report {name}", { name })}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onBlock}>
          <Ban aria-hidden /> {blocked ? t.rich("Unblock {name}", { name }) : t.rich("Block {name}", { name })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
