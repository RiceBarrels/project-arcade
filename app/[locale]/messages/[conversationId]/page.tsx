import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatPersonMenu } from "@/components/messages/chat-person-menu";
import { ChatSkeleton } from "@/components/messages/chat-skeleton";
import { ConversationView } from "@/components/messages/chat-view";
import { DELETED_ACCOUNT } from "@/components/messages/types";
import { TopBar } from "@/components/mobile/top-bar";
import { localePath } from "@/i18n/config";
import { alternates, getT } from "@/i18n/server";
import { getChatBar, getConversationView } from "@/lib/data/conversations";
import { getCurrentUser, requireUser } from "@/lib/data/session";

// One chat (plan 3.1, 4.3, 4.5): texts and loan cards in one timeline. proxy.ts
// has already answered an id that isn't one of your chats (404) and an old
// /messages/<loanId> link (307 to the chat with ?loan=<loanId>). The back bar
// stays in the static shell, so the first paint and the phone's push slide
// already show it; the name and the person menu stream into their own slots.
// ?loan=<id> opens the window at that loan's newest card (S5).

type Params = Promise<{ locale: string; conversationId: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const [{ conversationId }, t] = await Promise.all([params, getT()]);
  return { title: t("Messages"), alternates: await alternates(`/messages/${conversationId}`) };
}

async function bar(params: Params) {
  const { conversationId } = await params;
  const user = await getCurrentUser();
  return user ? getChatBar(conversationId, user.id) : null;
}

/** The other person's name in the phone bar. */
async function Title({ params }: { params: Params }) {
  const [b, t] = await Promise.all([bar(params), getT()]);
  if (!b) return null;
  return b.other?.display_name ?? t(DELETED_ACCOUNT);
}

/** The person menu in the phone bar (desktop: the chat pane's header has its own). */
async function Menu({ params }: { params: Params }) {
  const [{ conversationId }, b] = await Promise.all([params, bar(params)]);
  return b?.other ? <ChatPersonMenu conversationId={conversationId} other={b.other} iBlocked={b.iBlocked} /> : null;
}

async function Chat({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const [{ conversationId }, search, t] = await Promise.all([params, searchParams, getT()]);
  const user = await requireUser(localePath(`/messages/${conversationId}`, t.locale));
  const view = await getConversationView(conversationId, { id: user.id, display_name: user.display_name }, one(search.loan) ?? null);
  if (!view) notFound();
  return <ConversationView view={view} />;
}

export default function ConversationPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  return (
    <>
      <TopBar
        back
        fallback="/messages"
        titleDir="auto"
        title={
          <Suspense fallback={null}>
            <Title params={params} />
          </Suspense>
        }
        end={
          <Suspense fallback={null}>
            <Menu params={params} />
          </Suspense>
        }
      />
      <Suspense fallback={<ChatSkeleton />}>
        <Chat params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
