"use client";

import { useSyncExternalStore } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const noSubscribe = () => () => {};

/**
 * A chat's loading placeholder (the chat pages' Suspense fallback): a few
 * message rows and the composer's shape. On phones it fills the screen like
 * the chat will ([data-chat], globals.css, Chats), but only when the browser
 * draws it (a client navigation, or rendered after the page loaded). The
 * server's HTML has no marker: WebKit holds a page load's first paint while
 * the footer is hidden and nothing much else is on screen, which in dark
 * mode shows a blank white screen until the chat arrives (as with the
 * listing form, components/listing/step-skeleton.tsx).
 */
export function ChatSkeleton() {
  const browser = useSyncExternalStore(noSubscribe, () => true, () => false);
  return (
    <div
      data-chat={browser ? "" : undefined}
      aria-hidden
      className="flex min-h-80 flex-1 flex-col gap-4 data-chat:min-h-0 md:min-h-0 md:p-4"
    >
      <div className="flex flex-1 flex-col justify-end gap-5 overflow-hidden">
        {["w-3/5", "w-2/5", "w-4/5"].map((width) => (
          <div key={width} className="flex items-start gap-3">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2 pt-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className={`h-4 ${width}`} />
            </div>
          </div>
        ))}
      </div>
      <Skeleton className="mb-3 h-11 shrink-0 rounded-lg md:mb-0" />
    </div>
  );
}
