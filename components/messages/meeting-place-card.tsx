"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Copy, MapPin } from "lucide-react";
import { shareMeetingPlace } from "@/components/borrowing/actions";
import { SAVE_ERROR } from "@/components/borrowing/shared";
import { PlaceDataCredit } from "@/components/place-data-credit";
import { Button } from "@/components/ui/button";
import { useRouter, useT } from "@/i18n/client";

/**
 * The meeting place part of a loan thread, while the loan is approved or handed off: the card when an
 * address is shared, else `notice` ("No meeting place set yet"), with "Share meeting address" for the
 * lender when the listing has one (F15; ThreadData.canShareMeetingAddress). That share's answer is said
 * in a line that stays through the refresh that brings the card in its place, and focus moves to the
 * card (the button it was on is gone).
 */
export function MeetingPlace({
  loanId,
  address,
  changed,
  canShare,
  preview,
  notice,
}: {
  loanId: string;
  address: string | null;
  changed: boolean;
  canShare: boolean;
  preview: boolean;
  notice: React.ReactNode;
}) {
  const t = useT();
  const router = useRouter();
  const [said, setSaid] = useState<{ text: string; error?: boolean } | null>(null);
  const [sharing, startSharing] = useTransition();
  const [shared, setShared] = useState(false);

  function share() {
    // Pressed again while on its way: that share answers (the button stays enabled, so focus stays).
    if (sharing) return;
    setSaid(null);
    startSharing(async () => {
      // No answer (offline) reads as the action's own failure.
      const res = await shareMeetingPlace(loanId, t.locale).catch(() => null);
      if (!res?.ok) return setSaid({ text: t(res ? res.error : SAVE_ERROR), error: true });
      setSaid({ text: t("Meeting address shared") });
      setShared(true);
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {address !== null ? (
        <MeetingPlaceCard loanId={loanId} address={address} changed={changed} preview={preview} focusOnShow={shared} />
      ) : (
        <>
          {notice}
          {canShare && !preview && (
            <Button type="button" onClick={share} aria-busy={sharing || undefined}>
              <MapPin aria-hidden />
              {t("Share meeting address")}
            </Button>
          )}
        </>
      )}
      <SaidLines said={said} />
    </div>
  );
}

/**
 * An answer: an error as an alert, anything else in a status line that is always on the page (a live
 * region that arrives with its text isn't read, as after an error then a success).
 */
function SaidLines({ said }: { said: { text: string; error?: boolean } | null }) {
  return (
    <>
      {said?.error && (
        <p role="alert" className="text-sm font-bold text-destructive">
          {said.text}
        </p>
      )}
      <p role="status" className="text-sm empty:hidden">
        {said && !said.error ? said.text : ""}
      </p>
    </>
  );
}

/**
 * The meeting place in a loan thread (docs/copy-en.md 37.5), while the loan
 * is approved or handed off: the address the lender shared, to copy. The
 * lender also gets "Share updated address" when the listing's address changed
 * since (components/borrowing/actions.ts, shareMeetingPlace); the thread is
 * read per request, so a refresh shows the new one. Copying that fails leaves
 * the address easy to select by hand (one tap selects all of it).
 */
function MeetingPlaceCard({
  loanId,
  address,
  changed,
  preview,
  focusOnShow,
}: {
  loanId: string;
  address: string;
  changed: boolean;
  preview: boolean;
  focusOnShow: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  // Just shared from this page: focus comes here, where the button that shared it was.
  useEffect(() => {
    if (focusOnShow) heading.current?.focus();
  }, [focusOnShow]);
  const [said, setSaid] = useState<{ text: string; error?: boolean } | null>(null);
  const [sharing, startSharing] = useTransition();

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setSaid({ text: t("Address copied") });
    } catch {
      setSaid({ text: t("Couldn't copy. Select the address and copy it yourself."), error: true });
    }
  }

  function share() {
    setSaid(null);
    startSharing(async () => {
      // No answer (offline) reads as the action's own failure.
      const res = await shareMeetingPlace(loanId, t.locale).catch(() => null);
      if (!res?.ok) return setSaid({ text: t(res ? res.error : SAVE_ERROR), error: true });
      setSaid({ text: t("Updated address shared") });
      router.refresh();
    });
  }

  return (
    <section aria-labelledby="meeting-place-heading" className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-xs">
      <h2 ref={heading} tabIndex={-1} id="meeting-place-heading" className="flex items-center gap-2 font-bold outline-none">
        <MapPin aria-hidden className="size-5 shrink-0" />
        {t("Meeting place")}
      </h2>
      <p dir="auto" className="text-lg font-medium break-words select-all ltr:text-left rtl:text-right">
        {address}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={copy}>
          <Copy aria-hidden />
          {t("Copy address")}
        </Button>
        {changed && !preview && (
          <Button type="button" onClick={share} disabled={sharing}>
            {t("Share updated address")}
          </Button>
        )}
      </div>
      <SaidLines said={said} />
      <PlaceDataCredit />
    </section>
  );
}
