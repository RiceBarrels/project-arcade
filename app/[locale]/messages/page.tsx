import { Suspense } from "react";
import type { Metadata } from "next";
import { BodyHeader, BodyHeaderDescription, BodyHeaderTitle } from "@/components/body-header";
import { ChatList, WarmChatList } from "@/components/messages/conversation-list";
import { Skeleton } from "@/components/ui/skeleton";
import { localePath } from "@/i18n/config";
import { alternates, getT } from "@/i18n/server";
import { getConversationList } from "@/lib/data/conversations";
import { requireUser } from "@/lib/data/session";

// /messages (plan 3.1, 4.4): on phones the chat list (the Messages tab); on
// desktop the pane beside the layout's list, empty until a chat is picked.

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Messages"), alternates: await alternates("/messages") };
}

async function List() {
  const t = await getT();
  const user = await requireUser(localePath("/messages", t.locale));
  // The same read as the layout's sidebar (React cache: one per request).
  return <ChatList initial={await getConversationList(user.id)} />;
}

function ListFallback() {
  return (
    <div className="space-y-3" aria-hidden>
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-16 rounded-xl" />
      ))}
    </div>
  );
}

export default async function MessagesPage() {
  const t = await getT();
  return (
    <>
      <div className="space-y-6 md:hidden">
        <BodyHeader>
          <BodyHeaderTitle>{t("Messages")}</BodyHeaderTitle>
          <BodyHeaderDescription>{t("Chat with anyone on the site. Every step of a loan shows up as a card in your chat.")}</BodyHeaderDescription>
        </BodyHeader>
        {/* While the list loads: the list this device read in the background, else the skeleton. */}
        <Suspense fallback={<WarmChatList fallback={<ListFallback />} />}>
          <List />
        </Suspense>
      </div>
      <div className="hidden flex-1 items-center justify-center p-6 md:flex">
        <p className="text-lg font-semibold text-muted-foreground">{t("Pick a chat")}</p>
      </div>
    </>
  );
}
