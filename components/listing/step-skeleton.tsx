"use client";

import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

/**
 * The listing form's loading placeholder: the Suspense fallback of /lending/new and /item/[id]/edit, shown while
 * the sign-in check runs. When the browser draws it (a client navigation), it carries data-step-skeleton, so on
 * phones it fills the screen with no footer, as the step form will (globals.css). The server's HTML leaves the
 * marker out: on a page load WebKit holds its first paint while the footer is hidden and the page is still
 * streaming (a blank screen, white even in dark mode, until the form comes), so a load paints this placeholder and
 * the footer at once instead, as before. A fallback still waiting for its content is never hydrated, so it doesn't
 * change on its own.
 */
export function StepSkeleton() {
  const browser = useSyncExternalStore(noSubscribe, () => true, () => false);
  return (
    <div
      data-step-skeleton={browser ? "" : undefined}
      className="h-96 animate-pulse rounded-lg border border-border bg-muted"
      aria-hidden
    />
  );
}
