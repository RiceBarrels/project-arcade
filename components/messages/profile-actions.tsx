"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { BodyHeaderButton } from "@/components/body-header";
import { blockMember, unblockMember } from "@/components/blocks/actions";
import { BlockDialog } from "@/components/blocks/block-dialog";
import { ReportDialog } from "@/components/report-button";
import { useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { msg } from "@/i18n/msg";
import { PersonMenu } from "./person-menu";
import type { BlockRisk, Person } from "./types";

const BLOCK_ERROR = msg("Couldn't block {name}. Please try again.");
const UNBLOCK_ERROR = msg("Couldn't unblock {name}. Please try again.");

/**
 * "Message {name}" on someone else's profile (plan 1.7, 39.5): the page's
 * BodyHeader action, so on phones it docks in the top bar once scrolled past,
 * as "Message" (D29: the only one that docks). Opens /messages/with/<id>,
 * which goes to your chat with them when you have one.
 */
export function MessageButton({ person }: { person: Person }) {
  const t = useT();
  return (
    <BodyHeaderButton asChild short={t.ctx("body header short", "Message")}>
      <Link href={`/messages/with/${person.id}`}>
        <MessageSquare aria-hidden data-icon="inline-start" />
        {t("Message {name}", { name: person.display_name })}
      </Link>
    </BodyHeaderButton>
  );
}

/**
 * "More actions for {name}" on someone else's profile (39.5): Report {name}
 * and Block or Unblock {name}, with their dialogs. Never docked (a docked
 * copy can't open a menu, D29). `blocked`: whether you have blocked them,
 * read per visitor (never from a cached read). `risks`: the loans a block
 * could end (lib/cards.ts blockRisks), for the block confirm.
 */
export function ProfileMenu({ person, blocked: initial, risks = [] }: { person: Person; blocked: boolean; risks?: BlockRisk[] }) {
  const t = useT();
  const [blocked, setBlocked] = useState(initial);
  const [reporting, setReporting] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [said, setSaid] = useState("");
  const name = <bdi dir="auto">{person.display_name}</bdi>;
  return (
    <>
      <PersonMenu person={person} blocked={blocked} onReport={() => setReporting(true)} onBlock={() => setBlocking(true)} />
      <p role="status" className="sr-only">
        {said}
      </p>
      <ReportDialog
        target="user"
        targetId={person.id}
        open={reporting}
        onOpenChange={setReporting}
        block={blocked ? undefined : { name: person.display_name }}
        onBlocked={() => setBlocked(true)}
      />
      <BlockDialog
        mode={blocked ? "unblock" : "block"}
        name={name}
        open={blocking}
        onOpenChange={setBlocking}
        risks={blocked ? [] : risks}
        onConfirm={async () => {
          const act = blocked ? unblockMember : blockMember;
          const res = await act(person.id, t.locale).catch(() => ({ ok: false as const, error: blocked ? UNBLOCK_ERROR : BLOCK_ERROR }));
          if (!res.ok) return res.error;
          setSaid(blocked ? t("{name} is unblocked.", { name: person.display_name }) : t("{name} is blocked.", { name: person.display_name }));
          setBlocked(!blocked);
          return null;
        }}
      />
    </>
  );
}
