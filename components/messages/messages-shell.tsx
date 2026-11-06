/**
 * The messages section's frame (app/[locale]/messages/layout.tsx). md and
 * up: two panes, the chat list beside the page, together filling the screen
 * under the header (globals.css, Chats). Flat on the page (no card or divider
 * around them): the gap between the panes sets them apart. The list is in the layout, around
 * the section's template, so it stays mounted (and scrolled) while chats
 * are switched. Phones: only the page; the list is the /messages page itself.
 */
export function MessagesShell({ sidebar, children }: { sidebar: React.ReactNode; children: React.ReactNode }) {
  return (
    <div
      data-chat-shell=""
      className="md:grid md:min-h-0 md:flex-1 md:grid-cols-[20rem_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)] md:gap-6 md:overflow-hidden"
    >
      <aside className="hidden min-h-0 flex-col md:flex">{sidebar}</aside>
      <div data-chat-pane="" className="md:flex md:min-h-0 md:flex-col">
        {children}
      </div>
    </div>
  );
}
