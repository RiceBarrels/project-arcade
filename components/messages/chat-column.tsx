"use client";

import { useLayoutEffect, useRef } from "react";
import { useKeyboardLift } from "@/components/mobile/use-keyboard-lift";

/**
 * An open chat: the column every chat page renders, a new chat included
 * (NewConversation and ConversationView both use this one, so the composer
 * stays the same element when a new chat turns into a chat in place, and the
 * phone's keyboard stays up, plan D23). Rows, top to bottom: the pane header
 * (md and up; on phones the name is in the back bar), the open-loans strip,
 * the log (its own scroller) and the composer.
 *
 * Phones: the column fills the screen under the back bar (globals.css,
 * Chats) and, while the keyboard is up, ends on its top edge
 * (use-keyboard-lift.ts). The composer (or what says why you can't send)
 * floats over the end of the log, on glass, so the messages scroll under it:
 * its height is kept in --chat-dock-h, which the log keeps free at its end
 * (message-log.tsx), so the newest message rests just above it. md and up:
 * it fills the chat pane, the composer in the flow below the log.
 * [data-chat] is on the chat itself only, never on a page's static shell (see
 * chat-skeleton.tsx).
 */
export function ChatColumn({
  header,
  strip,
  log,
  composer,
}: {
  header?: React.ReactNode;
  strip?: React.ReactNode;
  log: React.ReactNode;
  composer: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  useKeyboardLift(ref);
  // Before the first paint, and again whenever it changes size (the box growing with a long message, an
  // error line): a change of the log's end room makes the log keep its place (use-chat-scroll.ts).
  useLayoutEffect(() => {
    const column = ref.current;
    const el = dock.current;
    if (!column || !el) return;
    const set = () => column.style.setProperty("--chat-dock-h", `${Math.ceil(el.getBoundingClientRect().height)}px`);
    set();
    const sized = new ResizeObserver(set);
    sized.observe(el);
    return () => sized.disconnect();
  }, []);
  return (
    <div ref={ref} data-chat="" className="relative flex min-h-0 flex-1 flex-col">
      {header}
      {strip}
      {log}
      <div ref={dock} data-chat-dock="" className="shrink-0 max-md:absolute max-md:inset-x-0 max-md:bottom-0 max-md:z-10 max-md:glass">
        {composer}
      </div>
    </div>
  );
}
