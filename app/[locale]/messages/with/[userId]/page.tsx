import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChatSkeleton } from "@/components/messages/chat-skeleton";
import { ConversationView, NewConversation } from "@/components/messages/chat-view";
import { TopBar } from "@/components/mobile/top-bar";
import { localePath } from "@/i18n/config";
import { alternates, getT } from "@/i18n/server";
import { getProfile } from "@/lib/data/catalogue";
import { getNewConversation } from "@/lib/data/conversations";
import { requireUser } from "@/lib/data/session";
import { isUuid } from "@/lib/domain";

// A new chat with someone (D22, D23; plan 1.7). proxy.ts has already answered
// an unknown member (404), yourself (307 to /messages) and a chat you already
// have (307 to it), so this page normally renders the start: the safety header,
// the state notice (blocked, the daily limit, 18+) and the composer. The first
// message creates the chat (start_conversation) and the page becomes that chat
// in place, replacing the URL without a navigation, so Back still leads to the
// profile and the keyboard stays up.

type Params = Promise<{ locale: string; userId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const [{ userId }, t] = await Promise.all([params, getT()]);
  return { title: t("Messages"), alternates: await alternates(`/messages/with/${userId}`) };
}

/** Their name in the phone bar (public profile). */
async function Title({ params }: { params: Params }) {
  const { userId } = await params;
  return (await getProfile(userId))?.display_name ?? null;
}

async function Start({ params }: { params: Params }) {
  const [{ userId }, t] = await Promise.all([params, getT()]);
  const user = await requireUser(localePath(`/messages/with/${userId}`, t.locale));
  if (!isUuid(userId) || userId === user.id) notFound();
  const found = await getNewConversation(userId, { id: user.id, display_name: user.display_name });
  if (!found) notFound();
  if ("conversation" in found) return <ConversationView view={found.conversation} />;
  return <NewConversation start={found.start} />;
}

export default function NewConversationPage({ params }: { params: Params }) {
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
      />
      <Suspense fallback={<ChatSkeleton />}>
        <Start params={params} />
      </Suspense>
    </>
  );
}
