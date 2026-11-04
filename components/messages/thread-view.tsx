import { Info, Lock, ShieldCheck } from "lucide-react";
import { BodyHeader, BodyHeaderMedia, BodyHeaderTitle } from "@/components/body-header";
import { CategoryArtwork } from "@/components/illustrations";
import { LoanCard, type LoanCardData } from "@/components/incoming-requests";
import { ReportButton } from "@/components/report-button";
import type { Translator } from "@/i18n/core";
import { getT } from "@/i18n/server";
import { formatMessageTime } from "./format";
import { LoanStatusBadge } from "./loan-status-badge";
import { MeetingPlace } from "./meeting-place-card";
import { MessageComposer } from "./message-composer";
import { DELETED_ACCOUNT, type ThreadData, type ThreadMessage } from "./types";

// One conversation per loan. Server component; the loan card at the top (the
// request with its answers, and the return time to propose and accept), the composer and the report
// dialog run on the client. `card` is left out in the sample conversation.
export async function ThreadView({ thread, card, preview = false }: { thread: ThreadData; card?: LoanCardData; preview?: boolean }) {
  const t = await getT();
  const otherName = thread.other?.display_name ?? t(DELETED_ACCOUNT);
  const { status } = thread;

  // Who may write, per docs/copy-en.md 17.6:
  // - requested: locked until the lender approves (no messages can exist yet,
  //   so the list is left out too; the loan card above is the whole page).
  // - approved / handed_off: open.
  // - returned / damaged: still open (owner decision, matches messages_insert in
  //   supabase/05-messages-and-deletion.sql) so a damage claim can be settled; shows the finished-loan banner.
  // - declined / cancelled: never opened (getMyConversations doesn't list them either).
  // A deleted other party also closes the composer (the insert policy requires both people to exist).
  const isFinished = status === "returned" || status === "damaged";
  const isOpen = status === "approved" || status === "handed_off" || isFinished;
  const canWrite = isOpen && thread.other !== null;
  const placeOpen = status === "approved" || status === "handed_off";
  const hasPlace = placeOpen && thread.meetingAddress !== null;

  return (
    <div className="space-y-6">
      {preview && (
        <p className="rounded-lg border border-border bg-secondary p-3 font-bold text-secondary-foreground shadow-xs sm:p-4">
          {t("Sample conversation. Nothing here is real or saved.")}
        </p>
      )}

      {/* On phones the title docks in the top bar once scrolled past (body-header.tsx). */}
      <BodyHeader>
        {thread.itemCategory && (
          <BodyHeaderMedia>
            <CategoryArtwork
              slug={thread.itemCategory}
              className="size-16 shrink-0 rounded-lg border border-border p-1 sm:size-20"
            />
          </BodyHeaderMedia>
        )}
        {/* Docked in the top bar: only the other person's name, like a messages app. */}
        <BodyHeaderTitle
          className="text-3xl break-words sm:text-4xl"
          bar={thread.other ? <bdi dir="auto">{otherName}</bdi> : otherName}
        >
          {/* A deleted account gets its own sentence: some languages attach words to a name
              (Japanese さん) that don't fit "Deleted account". */}
          {thread.other
            ? t.rich("{item} with {name}", { item: thread.itemTitle, name: <bdi>{otherName}</bdi> })
            : t("{item} with Deleted account", { item: thread.itemTitle })}
        </BodyHeaderTitle>
        {/* With a loan card the status and the return time are on the card. */}
        {!card && (
          <div>
            <LoanStatusBadge status={status} />
          </div>
        )}
      </BodyHeader>

      {card && <LoanCard loan={card} />}

      {/* The meeting place (docs/copy-en.md 37.5): only while the loan is approved or handed off. */}
      {placeOpen && (
        <MeetingPlace
          loanId={thread.loanId}
          address={hasPlace ? thread.meetingAddress : null}
          changed={thread.meetingAddressChanged}
          canShare={thread.canShareMeetingAddress}
          preview={preview}
          notice={<Notice icon="info">{t("No meeting place set yet. Agree one here.")}</Notice>}
        />
      )}

      <section
        aria-label={t("Safety")}
        className="space-y-2 rounded-lg border border-border bg-accent p-4 text-accent-foreground shadow-xs"
      >
        <p className="flex items-start gap-2 font-bold">
          <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
          {t("The other person can't see your email address. Keep chat on the site.")}
        </p>
        <ul className="space-y-1 ps-7 text-sm font-medium">
          <li className="list-disc">{t("Don't share passwords, payment details, or ID numbers in messages.")}</li>
          <li className="list-disc">{t("Meet somewhere public if you can.")}</li>
        </ul>
      </section>

      {status !== "requested" && (
        <section aria-labelledby="thread-messages-heading" className="space-y-3">
          <h2 id="thread-messages-heading" className="sr-only">
            {t("Messages")}
          </h2>
          {thread.messages.length === 0 ? (
            // Only while there is still a handoff to arrange with someone who can answer:
            // a declined, cancelled or finished loan, or a deleted other account, says so
            // in its own notice below instead.
            canWrite && !isFinished ? (
              <p className="rounded-lg border border-dashed border-border bg-muted p-4 font-medium">{t("No messages yet. Say hello and agree a time and place.")}</p>
            ) : null
          ) : (
            <ol className="space-y-3">
              {thread.messages.map((m) => (
                <Bubble key={m.id} message={m} mine={m.sender_id === thread.myId} otherName={otherName} otherId={thread.other?.id ?? null} t={t} />
              ))}
            </ol>
          )}
        </section>
      )}

      {isFinished && <Notice icon="info">{t("This loan is finished. You can still message each other about a damage claim.")}</Notice>}
      {status === "requested" ? (
        <Notice icon="lock">
          {card?.role === "lender"
            ? t("Messaging opens once you approve the request.")
            : t("Messaging opens once the lender approves the request.")}
        </Notice>
      ) : !isOpen ? (
        <Notice icon="lock">{t("This request is closed, so you can't send new messages.")}</Notice>
      ) : !canWrite ? (
        <Notice icon="info">{t("The other person deleted their account, so new messages can't be sent.")}</Notice>
      ) : (
        <div className="space-y-2">
          <MessageComposer loanId={thread.loanId} senderId={thread.myId} preview={preview} />
          {/* The card above has the address: messages stay after the loan, an address typed here would too. */}
          {hasPlace && <p className="text-sm">{t("No need to type the address here: messages stay after the loan.")}</p>}
        </div>
      )}

      {thread.other && (
        <div
          role="group"
          aria-labelledby="report-conversation-label"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
        >
          <p id="report-conversation-label" className="text-sm font-bold">
            {t("Report this conversation")}
          </p>
          <ReportButton target="user" targetId={thread.other.id} />
        </div>
      )}
    </div>
  );
}

function Bubble({
  message,
  mine,
  otherName,
  otherId,
  t,
}: {
  message: ThreadMessage;
  mine: boolean;
  otherName: string;
  otherId: string | null;
  t: Translator;
}) {
  const sender = mine
    ? t("You")
    : message.sender_id === null
      ? t(DELETED_ACCOUNT)
      : message.sender_id === otherId
        ? otherName
        : t(DELETED_ACCOUNT);
  const time = formatMessageTime(message.created_at);
  return (
    <li className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] space-y-1 rounded-lg border border-border p-3 shadow-xs sm:max-w-[70%] ${
          mine ? "bg-primary text-primary-foreground" : "bg-card text-card-foreground"
        }`}
      >
        <p className="text-xs font-semibold">{sender}</p>
        <p dir="auto" className="break-words whitespace-pre-wrap">
          {message.body}
        </p>
        {time && (
          <p className="text-xs font-medium">
            <time dateTime={message.created_at}>{time}</time>
          </p>
        )}
      </div>
    </li>
  );
}

function Notice({ icon, children }: { icon: "lock" | "info"; children: React.ReactNode }) {
  const Icon = icon === "lock" ? Lock : Info;
  return (
    <p className="flex items-start gap-2 rounded-lg border border-border bg-muted p-4 font-bold">
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      {children}
    </p>
  );
}
