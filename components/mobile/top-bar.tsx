"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ListOrdered } from "lucide-react";
import { LanautLogo } from "@/components/brand/lanaut-logo";
import { Button } from "@/components/ui/button";
import { canGoBackInApp, clearNavDirection, markStepBack, setNavDirection, visibleBackBar } from "@/components/mobile/nav-effects";
import { MeIcon } from "@/components/mobile/tab-icons";
import { useRouter, useT } from "@/i18n/client";
import { Link } from "@/i18n/link";
import { SITE_STAGE } from "@/lib/site";

/**
 * The phone top bar (hidden from md up), one bar for every page, like an
 * app's navigation bar. No border; glass (globals.css: a translucent background
 * with a backdrop blur, so a page scrolling under the fixed bar shows through
 * softly); the same height and background on every page, so in page transitions only what is inside it moves (globals.css,
 * Page transitions): the bar itself never moves or changes size.
 *
 * - Without `back` (the layout renders it): the logo at the start, and
 *   at the end the round Me button (MeButton below), after the green "My
 *   queue" pill on the home page only (it renders [data-home-top]; folded to
 *   its icon while Home's search is docked here,
 *   components/catalogue/home-search.tsx). Fixed over the top of the content
 *   area, which runs under it (globals.css, Phone layout: the room it keeps
 *   at its top is the bar's height).
 * - With `back` (a page renders it, for pages opened from a tab: item,
 *   settings...): a round back button in the logo's place, and the
 *   page's `title` if it has no BodyHeader (a BodyHeader docks its own title
 *   here when it scrolls under the bar, components/body-header.tsx). Fixed,
 *   with a same-height spacer in the flow; while it is on the page the layout
 *   hides its own bar and the bottom tab bar (globals.css, [data-back-bar]).
 *   `title` may be a node (a chat: the other person's name, streamed in its
 *   own Suspense with a same-height fallback); `titleDir="auto"` for user
 *   text. `end` holds one control at the bar's end (a chat's person menu),
 *   which moves with its page like the title.
 *
 * Back goes through history when the entry before this one is a page of this
 * site (nav-effects.tsx tracks the depth), otherwise to `fallback`: the parent
 * or "/", never off the site and never a Back press that does nothing.
 * Pads itself under the status bar / notch when installed to the home screen.
 */
export function TopBar({
  back = false,
  fallback = "/",
  title,
  titleDir,
  end,
  queueLabel,
}: {
  back?: boolean;
  fallback?: string;
  title?: React.ReactNode;
  titleDir?: "auto";
  end?: React.ReactNode;
  queueLabel?: string;
}) {
  const homeBar = useQueueFit(queueLabel);
  if (!back) {
    return (
      <div ref={homeBar} data-mobile-top="" className="fixed inset-x-0 top-0 z-40 md:hidden">
        <BarFrame>
          {/* Makes way (rises and fades) when a BodyHeader title docks in its place (globals.css, Motion). */}
          <Link href="/" data-bar-logo="" className="flex items-center self-stretch [view-transition-name:bar-logo]">
            {/* The logo (32px high, inside the bar's 56px row) with the stage label beside it. */}
            <span className="flex items-end gap-1.5 leading-none">
              <LanautLogo className="h-8 w-auto" />
              <span className="text-xs text-foreground">{SITE_STAGE}</span>
            </span>
          </Link>
          {/* The end: one box, so the free space stays in one place (between the logo and it). */}
          <div className="ms-auto flex min-w-0 items-center gap-3">
            {/* Home only: "My queue" as a green pill (the theme's accent), its icon at the start. It folds to
                the icon while Home's search is docked in the bar (globals.css, Home search docking), and when
                its label has no room beside the logo and Me (useQueueFit); its name stays the visible
                label either way. Before that is measured (the server's page) it may shrink, its label ending
                with an ellipsis, but never below its 44px circle. */}
            {queueLabel && (
              <Button
                asChild
                data-bar-queue=""
                className="hidden min-w-11 shrink bg-accent text-accent-foreground hover:bg-accent/80 [view-transition-name:bar-queue] [body:has([data-home-top]:not([style*='display:_none']_*))_&]:inline-flex"
              >
                <Link href="/queue">
                  <ListOrdered aria-hidden data-icon="inline-start" />
                  <span data-bar-queue-label="">
                    <span>{queueLabel}</span>
                  </span>
                </Link>
              </Button>
            )}
            <MeButton />
          </div>
        </BarFrame>
      </div>
    );
  }
  return (
    <div data-back-bar="" className="-mt-6 mb-4 h-(--top-bar-h) md:hidden">
      <BarFrame className="fixed inset-x-0 top-0 z-40">
        <BackButton fallback={fallback} />
        {title && <BarTitle dir={titleDir}>{title}</BarTitle>}
        {end && <BarEnd>{end}</BarEnd>}
      </BarFrame>
    </div>
  );
}

/** How long a tapped Me button's icon is marked for its hop (longer than it: globals.css, Bottom nav). */
const POP_MS = 600;

/**
 * Me (phones): a round button at the bar's end, to the member's own page,
 * which is pushed (it slides forward; its back bar returns). The same for
 * everyone: the bar is in the static shell and never reads the session, and
 * a signed-out visitor is sent to sign-in and back (proxy.ts), as the Me tab
 * did. Its own icon (tab-icons.tsx) hops once when pressed (not under
 * Reduce Motion): from the moment the finger lands, not on the click as the
 * tabs do. Me isn't on the page it opens, so the page transition shows a
 * still picture of it from about 50-100 ms after the click; starting at the
 * press, most of the hop is seen before that. (A key press: on its click.)
 * Hidden while a sign-in or sign-up form is on screen (its steps,
 * components/auth/steps.tsx), where it would only lead back to sign-in.
 */
function MeButton() {
  const t = useT();
  const [pop, setPop] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const hop = () => {
    window.clearTimeout(timer.current);
    setPop(true);
    timer.current = window.setTimeout(() => setPop(false), POP_MS);
  };
  return (
    <Button
      asChild
      variant="secondary"
      size="icon"
      data-bar-me=""
      className="shrink-0 rounded-full [view-transition-name:bar-me] [body:has([data-auth-steps]:not([style*='display:_none']_*))_&]:hidden"
    >
      <Link
        href="/profile"
        aria-label={t("Me")}
        onPointerDown={(e) => {
          if (e.button === 0 && !pop) hop();
        }}
        onClick={(e) => {
          // A key press (no pointer before it).
          if (e.detail === 0 && !pop) hop();
        }}
      >
        <MeIcon on={false} pop={pop} />
      </Link>
    </Button>
  );
}

/**
 * "My queue" shows only its icon when the bar has no room for its label
 * beside the logo and Me (a long label at 320px: ja, vi, ru, zh-Hant), as when
 * Home's search is docked (globals.css, Home search docking): measured here,
 * data-queue-fold. Already in its state on the frame the pill first shows
 * (data-queue-ready switches its motion on two frames later).
 */
function useQueueFit(label?: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const pill = ref.current?.querySelector<HTMLElement>("[data-bar-queue]");
    const logo = ref.current?.querySelector<HTMLElement>("[data-bar-logo]");
    const me = ref.current?.querySelector<HTMLElement>("[data-bar-me]");
    const row = logo?.parentElement;
    if (!pill || !logo || !row) return;
    let ready = 0;
    let shown = false;
    const check = () => {
      if (!pill.getClientRects().length) {
        shown = false; // not Home
        return;
      }
      // The pill with its label, as a still copy out of the flow: the bar's own may be folded or moving.
      const copy = pill.cloneNode(true) as HTMLElement;
      for (const el of [copy, ...copy.querySelectorAll<HTMLElement>("[data-bar-queue-label]")]) {
        for (const name of ["data-bar-queue", "data-bar-queue-label", "data-queue-fold", "data-queue-ready"]) el.removeAttribute(name);
      }
      copy.inert = true;
      Object.assign(copy.style, { position: "absolute", visibility: "hidden", display: "inline-flex", whiteSpace: "nowrap", viewTransitionName: "none" });
      row.append(copy);
      const full = copy.getBoundingClientRect().width;
      copy.remove();
      const cs = getComputedStyle(row);
      // Me's button and the gap before it (both in the end box beside the pill), when it shows.
      const meRoom = me?.getClientRects().length && me.parentElement ? me.getBoundingClientRect().width + parseFloat(getComputedStyle(me.parentElement).columnGap) : 0;
      const room = row.clientWidth - parseFloat(cs.paddingInlineStart) - parseFloat(cs.paddingInlineEnd) - parseFloat(cs.columnGap) - meRoom;
      if (!shown) {
        // Just shown (first load, or back on Home): no motion into its state.
        shown = true;
        pill.removeAttribute("data-queue-ready");
        cancelAnimationFrame(ready);
        ready = requestAnimationFrame(() => (ready = requestAnimationFrame(() => pill.setAttribute("data-queue-ready", ""))));
      }
      pill.toggleAttribute("data-queue-fold", logo.getBoundingClientRect().width + full > room);
    };
    check();
    // The row (screen width), the logo and its stage label (the label's font arriving), the pill (hidden -> shown) and Me.
    const resize = new ResizeObserver(check);
    for (const el of [row, logo, pill, me]) if (el) resize.observe(el);
    return () => {
      cancelAnimationFrame(ready);
      resize.disconnect();
    };
  }, [label]);
  return ref;
}

/**
 * The bar's box: background, safe-area padding, and one row of the bar's
 * height. Also used, without a background, by BodyHeader for what it docks,
 * so docked items line up with the bar's own.
 */
export function BarFrame({
  className = "",
  transparent = false,
  children,
  ...props
}: React.ComponentProps<"div"> & { transparent?: boolean }) {
  return (
    <div
      className={`pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] ${
        transparent ? "pointer-events-none" : "glass [view-transition-name:top-bar]"
      } ${className}`}
      {...props}
    >
      <div className="flex h-14 items-center gap-3 px-4">{children}</div>
    </div>
  );
}

/**
 * A title in the bar. Its own view-transition name for each page (and a
 * shared class for the CSS), so the old page's title leaves with the old page
 * and the new one arrives with the new page, even when both have one. It runs
 * in the page's direction. A title's own direction (dir="auto" for user text,
 * an item or a person's name; never for a UI sentence) goes on the element
 * that cuts it short, so text in the other direction loses its end, not its
 * start: this element for a plain title, the inner button for a docked
 * BodyHeader title (body-header.tsx).
 */
export function BarTitle({ children, className = "", ...props }: React.ComponentProps<"p">) {
  const name = `bar-title-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <p
      style={{ viewTransitionName: name }}
      className={`min-w-0 flex-1 truncate font-semibold [view-transition-class:bar-item] ltr:text-left rtl:text-right ${className}`}
      {...props}
    >
      {children}
    </p>
  );
}

/** One control at the end of the bar, named per page like BarTitle so it arrives and leaves with its page. */
function BarEnd({ children }: { children: React.ReactNode }) {
  const name = `bar-end-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div style={{ viewTransitionName: name }} className="ms-auto flex shrink-0 items-center [view-transition-class:bar-item]">
      {children}
    </div>
  );
}

function BackButton({ fallback }: { fallback: string }) {
  const router = useRouter();
  const t = useT();

  function goBack() {
    // A step of a step-by-step form (the listing form on phones: same-page
    // history entries it pushed with { __paStep }): back one step, with no page
    // slide; the form plays its own step slide for a Back from our button.
    const state = window.history.state;
    if (state?.__paStep != null) {
      markStepBack();
      window.history.back();
      return;
    }
    // The form reloaded on a later step: it starts over on this entry, which keeps how many step entries
    // sit below it (__paStepDepth). Those are stale, so Back passes them and the form's own entry, to the
    // page before the form (F31).
    // (The browser's and the system's own Back from there are passed on by the form itself:
    // components/steps/use-step-flow.ts.)
    const stale = typeof state?.__paStepDepth === "number" && state.__paStepDepth > 0 ? state.__paStepDepth : 0;
    const back = () => (stale ? window.history.go(-(stale + 1)) : router.back());
    if (!canGoBackInApp(stale)) {
      setNavDirection("back");
      router.push(fallback);
      return;
    }
    // Next restores the previous page from its cache on history.back(), outside
    // a React transition, so <ViewTransition> doesn't fire. Wrap it in a plain
    // document view transition instead (globals.css: data-nav="back-root"; a
    // short cross-fade under Reduce Motion).
    const canAnimate =
      typeof document.startViewTransition === "function" && window.matchMedia("(width < 48rem)").matches;
    if (!canAnimate) {
      back();
      return;
    }
    const token = setNavDirection("back-root");
    const leaving = visibleBackBar();
    const vt = document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          // The new picture is taken when this resolves, so wait until the page
          // we go back to is really on screen (this page's bar hidden or gone;
          // a fixed delay after popstate is too short on a slow phone, and the
          // tab page's bars would then just appear afterwards). Rendering is
          // paused in here (no requestAnimationFrame), so poll with timers, and
          // never hold the screen frozen for long.
          const started = Date.now();
          const check = () => {
            if (visibleBackBar() !== leaving || Date.now() - started > 600) resolve();
            else setTimeout(check, 16);
          };
          back();
          setTimeout(check, 16);
        }),
    );
    vt.finished.finally(() => clearNavDirection(token));
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      onClick={goBack}
      aria-label={t("Back")}
      className="rounded-full [view-transition-name:bar-back]"
    >
      <ArrowLeft aria-hidden className="size-5 rtl:-scale-x-100" />
    </Button>
  );
}
