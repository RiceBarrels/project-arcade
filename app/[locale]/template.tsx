"use client";

import { useEffect, ViewTransition } from "react";
import { clearNavDirection, currentNavToken } from "@/components/mobile/nav-effects";

// A template remounts on every navigation between pages, so the page content
// gets an enter/exit view transition. The animation itself lives in
// globals.css: phones only, only when <html data-nav> says which way to slide
// (a short cross-fade under Reduce Motion). Browsers without the View
// Transitions API just swap pages as before.
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // The slide has finished by now; clear the direction so a later programmatic
    // navigation (a form redirect, router.refresh) doesn't reuse it. Only the
    // direction that led here: a newer one (the next tap) is left alone, and
    // the Back button's own transition (back-root) clears itself when it ends.
    const token = currentNavToken();
    const t = setTimeout(() => {
      if (document.documentElement.dataset.nav !== "back-root") clearNavDirection(token);
    }, 1000);
    return () => clearTimeout(t);
  }, []);

  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
