import { Suspense } from "react";
import { MessagesShell } from "@/components/messages/messages-shell";
import { WarmConversationSidebar } from "@/components/messages/conversation-list";
import { MessagesSidebar } from "@/components/messages/messages-sidebar";
import { getConversationList } from "@/lib/data/conversations";
import { getCurrentUser } from "@/lib/data/session";

// The Messages frame (plan 3.1, 4.2): on desktop the chat list beside the open
// chat. A layout wraps messages/template.tsx, not the other way round, so the
// sidebar never remounts or slides when the chat changes; the selected row
// comes from the URL in the client sidebar (also after D23's replaceState). The
// list is read per visitor inside Suspense (Cache Components) and shared with
// the list page through React cache(); on /messages/preview the client sidebar
// shows the sample list instead (MessagesSidebar reads the URL). On phones the
// sidebar is hidden and /messages is the list itself. While the sidebar's
// list loads, the list this device read in the background shows in its place
// (WarmConversationSidebar), for the signed-in member only.

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <MessagesShell
      sidebar={
        <Suspense fallback={<WarmConversationSidebar />}>
          <Sidebar />
        </Suspense>
      }
    >
      {children}
    </MessagesShell>
  );
}

async function Sidebar() {
  const user = await getCurrentUser();
  if (!user) return null; // proxy.ts sends signed-out visitors to sign in first
  // A failed read leaves the first page to the sidebar's own request: the open chat still works.
  const initial = await getConversationList(user.id).catch(() => null);
  return <MessagesSidebar initial={initial} />;
}
