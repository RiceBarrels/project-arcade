import { Suspense } from "react";
import type { Metadata } from "next";
import { ChatPersonMenu } from "@/components/messages/chat-person-menu";
import { ChatSkeleton } from "@/components/messages/chat-skeleton";
import { ConversationView } from "@/components/messages/chat-view";
import { DELETED_ACCOUNT } from "@/components/messages/types";
import { TopBar } from "@/components/mobile/top-bar";
import { localePath } from "@/i18n/config";
import { alternates, getT } from "@/i18n/server";
import { requireUser } from "@/lib/data/session";
import { previewConversation, previewOther, previewParams } from "@/lib/mock-messages";

// The sample chat (docs/messages-plan.md B2, 3.10): a static segment, so it wins
// over messages/[conversationId].
// Fixture data only (lib/mock-messages.ts): every card kind in every state,
// nothing read from or sent to the database beyond the session, and the chat's
// actions are stand-ins that send nothing.
//   ?as=lender|borrower  ?state=ok|you_blocked|unavailable|deleted|adult_only  ?loan=<fixture loan id>

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Messages"), alternates: await alternates("/messages/preview") };
}

/** The other person's name in the phone bar. */
async function PreviewTitle({ searchParams }: { searchParams: SearchParams }) {
  const [search, t] = await Promise.all([searchParams, getT()]);
  const { as, state } = previewParams({ as: one(search.as), state: one(search.state) });
  return previewOther(as, state)?.display_name ?? t(DELETED_ACCOUNT);
}

/** The person menu in the phone bar (desktop: the chat pane's header has its own). */
async function PreviewMenu({ searchParams }: { searchParams: SearchParams }) {
  const search = await searchParams;
  const { as, state } = previewParams({ as: one(search.as), state: one(search.state) });
  const other = previewOther(as, state);
  return other ? <ChatPersonMenu conversationId="preview" other={other} iBlocked={state === "you_blocked"} preview /> : null;
}

async function PreviewChat({ searchParams }: { searchParams: SearchParams }) {
  const [search, t] = await Promise.all([searchParams, getT()]);
  await requireUser(localePath("/messages/preview", t.locale));
  const { as, state } = previewParams({ as: one(search.as), state: one(search.state) });
  // After the session read, so the fixtures' times are this request's.
  const view = previewConversation({ as, state, loan: one(search.loan) ?? null });
  // The query goes along so "Show earlier messages" pages through the same variant.
  return <ConversationView view={view} preview={`as=${as}&state=${state}`} />;
}

export default function MessagesPreviewPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <TopBar
        back
        fallback="/messages"
        titleDir="auto"
        title={
          <Suspense fallback={null}>
            <PreviewTitle searchParams={searchParams} />
          </Suspense>
        }
        end={
          <Suspense fallback={null}>
            <PreviewMenu searchParams={searchParams} />
          </Suspense>
        }
      />
      <Suspense fallback={<ChatSkeleton />}>
        <PreviewChat searchParams={searchParams} />
      </Suspense>
    </>
  );
}
