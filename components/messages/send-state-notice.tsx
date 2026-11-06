"use client";

import { useId, useState } from "react";
import { CheckField } from "@/components/check-field";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { NEW_CONVERSATIONS_PER_DAY } from "@/lib/domain";
import type { SendState, StartState } from "./types";

/**
 * In place of the composer when you can't send (plan 4.6, 39.4): you
 * blocked them (with Unblock), they blocked you (neutral), their account is
 * gone, or you haven't confirmed you're 18 or older (with the checkbox and
 * Confirm). A new chat (`start`): blocked either way is the one neutral line,
 * and the daily limit on new chats has its own.
 */
export function SendStateNotice({
  state,
  name,
  start = false,
  onUnblock,
  onConfirmAdult,
}: {
  state: Exclude<SendState | StartState, "ok">;
  name: React.ReactNode;
  start?: boolean;
  onUnblock: () => void;
  /** Resolves to an English source string on failure, null when it went through. */
  onConfirmAdult: () => Promise<string | null>;
}) {
  const t = useT();
  return (
    <div className="flex shrink-0 flex-col gap-2 rounded-lg bg-muted p-4 text-sm font-medium md:mx-4 md:mb-4 mb-3">
      {state === "adult_only" ? (
        <AdultConfirm onConfirm={onConfirmAdult} />
      ) : state === "cap_reached" ? (
        <p>
          {t.plural(
            NEW_CONVERSATIONS_PER_DAY,
            "You've started {count} new chat in the last 24 hours. Keep going in a chat you already have, or try again later.",
            "You've started {count} new chats in the last 24 hours. Keep going in a chat you already have, or try again later.",
          )}
        </p>
      ) : state === "deleted" ? (
        <p>{t("The other person deleted their account, so new messages can't be sent.")}</p>
      ) : state === "you_blocked" && !start ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p>{t.rich("You blocked {name}.", { name })}</p>
          <Button type="button" variant="outline" size="sm" onClick={onUnblock}>
            {t("Unblock")}
          </Button>
        </div>
      ) : start ? (
        <p>{t.rich("You can't send messages to {name}.", { name })}</p>
      ) : (
        <p>{t("You can't send messages in this chat.")}</p>
      )}
    </div>
  );
}

function AdultConfirm({ onConfirm }: { onConfirm: () => Promise<string | null> }) {
  const t = useT();
  const id = useId();
  const [adult, setAdult] = useState(false);
  const [tried, setTried] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setTried(true);
        if (!adult || pending) return;
        setPending(true);
        setError(await onConfirm());
        setPending(false);
      }}
    >
      <p>{t("Confirm you're 18 or older to send messages.")}</p>
      <CheckField id={`${id}-adult`} checked={adult} onChange={setAdult} error={tried && !adult ? t("Please confirm to continue.") : undefined}>
        {t("I'm 18 or older.")}
      </CheckField>
      {error && (
        <p role="alert" className="font-bold text-destructive">
          {t(error)}
        </p>
      )}
      <Button type="submit" className="self-start" aria-busy={pending || undefined}>
        {t("Confirm")}
      </Button>
    </form>
  );
}
