"use client";

import { useId, useState } from "react";
import { Ban } from "lucide-react";
import { unblockMember } from "@/components/blocks/actions";
import { BlockDialog } from "@/components/blocks/block-dialog";
import { MemberAvatar } from "@/components/member-avatar";
import { LocalDay } from "@/components/request-form";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { DELETED_ACCOUNT, type BlockedMember } from "@/components/messages/types";

const UNBLOCK_ERROR = msg("Couldn't unblock {name}. Please try again.");

/**
 * Settings, "Blocked members" (plan 1.8, 39.6): the members you blocked,
 * newest first, each with when and an Unblock (with its confirm). A row
 * goes once unblocked. A deleted account's block is listed until it is
 * cleaned up (it can't be unblocked by name, but Unblock still works).
 */
export function BlockedList({ initial }: { initial: BlockedMember[] }) {
  const t = useT();
  const headingId = useId();
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState<BlockedMember | null>(null);
  const [said, setSaid] = useState("");
  const nameOf = (m: BlockedMember) => m.display_name ?? t(DELETED_ACCOUNT);
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="mb-2 flex items-center gap-2 text-2xl font-bold">
        <Ban aria-hidden className="size-6" /> {t("Blocked members")}
      </h2>
      <p className="mb-4 text-sm">{t("People you block can't message you or ask to borrow your things. You can unblock them here.")}</p>
      {rows.length === 0 ? (
        <p className="font-medium">{t("You haven't blocked anyone.")}</p>
      ) : (
        <ul className="flex flex-col">
          {rows.map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-3">
              <MemberAvatar size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  <bdi dir="auto">{nameOf(m)}</bdi>
                </p>
                <p className="text-sm text-muted-foreground">{t.rich("Blocked {date}", { date: <LocalDay iso={m.blocked_at} /> })}</p>
              </div>
              <Button type="button" variant="outline" size="sm" aria-label={t("Unblock {name}", { name: nameOf(m) })} onClick={() => setOpen(m)}>
                {t("Unblock")}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="sr-only">
        {said}
      </p>
      {open && (
        <BlockDialog
          mode="unblock"
          name={<bdi dir="auto">{nameOf(open)}</bdi>}
          open
          onOpenChange={(o) => !o && setOpen(null)}
          onConfirm={async () => {
            const res = await unblockMember(open.id, t.locale).catch(() => ({ ok: false as const, error: UNBLOCK_ERROR }));
            if (!res.ok) return res.error;
            setSaid(t("{name} is unblocked.", { name: nameOf(open) }));
            setRows((r) => r.filter((x) => x.id !== open.id));
            return null;
          }}
        />
      )}
    </section>
  );
}
