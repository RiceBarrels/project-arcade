"use client";

import { useCallback, useEffect, useLayoutEffect, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { useStepFlow as useSharedStepFlow, usePhone, usePhoneKnown } from "@/components/steps/use-step-flow";

// The listing form on phones (below md): one question per screen, Next and
// Back, then an overview with Publish (docs/copy-en.md section 38). From md up
// the same form stays one page: every step is always in the page, and only
// below md are the steps other than the current one hidden (CSS), so the
// server's page already shows the first step alone on a phone and the photos,
// the typed words and every choice stay where they are between steps.
// - History: each step after the first is its own entry (native pushState,
//   which Next keeps in step with the router without a new page: no template
//   remount, no page transition), with the same URL: the step is only in the
//   entry's state, never in the address and never an answer. (A step in the
//   URL raced Next: a refresh after saving rewrites the current entry with
//   its own URL and state.) Back from the first step leaves the page as usual.
// - How many step entries are above the page's own is counted here (Next's
//   refresh replaces the current entry's state), so leaving after a publish
//   goes back past all of them at once.
// - A load that lands on a step entry (a reload) has nothing to show there
//   yet: it starts over (a listing being edited: on the overview), and one
//   Back from there leaves the page.
// - Motion: Next slides the current step out towards the start and the next
//   one in from the end; Back the other way (mirrored right to left). A short
//   fade instead under Reduce Motion. A swipe-back or the browser's own Back
//   changes the step at once (the browser animates those); our Back buttons
//   (this form's, and the top bar's) slide back: both mark the move first
//   (markStepBack, components/mobile/nav-effects.tsx).

/** The history state key of a step entry (the top bar reads it too: components/mobile/top-bar.tsx). */
const STEP_KEY = "__paStep";

export const STEPS = ["photos", "title", "category", "condition", "description", "pricing", "damage", "address", "review"] as const;
export type StepId = (typeof STEPS)[number];
export const REVIEW = STEPS.length - 1;
/** The questions, counted for "Step {n} of {total}" (the overview isn't one). */
export const QUESTIONS = REVIEW;

export { usePhone, usePhoneKnown };

/**
 * The step flow (components/steps/use-step-flow.ts), phones only. `start`: where a fresh visit begins
 * (0, or the overview when editing). `motionRef`: the element that slides. `onShown(step)`: after a
 * step is on screen (focus, scroll).
 */
export function useStepFlow({
  start,
  motionRef,
  onShown,
}: {
  start: number;
  motionRef: RefObject<HTMLElement | null>;
  /** After a step is on screen: "init" for the first one (only when it isn't the first step: an edit's overview). */
  onShown: (step: number, how: "push" | "back" | "jump" | "init") => void;
}) {
  const flow = useSharedStepFlow({ count: STEPS.length, stateKey: STEP_KEY, start, motionRef, onShown, fadeOut: true, restartOnLeave: true });
  const { goTo: go } = flow;
  const goTo = useCallback((step: number, opts: { fromReview?: boolean } = {}) => go(step, { fromLast: opts.fromReview }), [go]);
  return { phone: flow.phone, step: flow.step, fromReview: flow.fromLast, slid: flow.slid, goTo, back: flow.back, leave: flow.leave, position: flow.position };
}

/**
 * One step's content. Below md only the current step shows, under its
 * progress line and question (the heading takes focus on arrival); from md up
 * every step shows, without either.
 */
export function Step({
  id,
  current,
  question,
  children,
  className,
}: {
  id: StepId;
  current: number;
  /** The step's question (docs/copy-en.md 38.2), or null when the content has its own. */
  question: string | null;
  children: React.ReactNode;
  className?: string;
}) {
  const t = useT();
  const index = STEPS.indexOf(id);
  const isReview = index === REVIEW;
  // Phones: the current step fills the screen down to the pinned bar, and on every step its answer sits
  // right under its question. (Not in the middle of the space: Safari showed that, Chromium didn't, and
  // it read as broken.) A step whose content carries its own question starts at the top.
  return (
    <div
      data-step={id}
      className={cn(index === current ? "max-md:flex max-md:flex-1 max-md:flex-col" : "max-md:hidden", className)}
    >
      <h2 id={`step-${id}`} tabIndex={-1} className={cn("space-y-1 outline-none md:hidden", question && "mb-4")}>
        {/* Read out with the question when the step opens; shown in the pinned bar at the bottom (list-form.tsx). */}
        {!isReview && <span className="sr-only">{t("Step {n} of {total}", { n: index + 1, total: QUESTIONS })}</span>}
        {question && <span className="block text-2xl font-bold leading-tight">{question}</span>}
      </h2>
      <div className={className ? "space-y-6" : undefined}>{children}</div>
    </div>
  );
}

/**
 * Phones: the steps fill the screen. The form stretches from where it starts
 * to the bottom of the screen (measured: what sits above it differs per
 * step), the bar of buttons stays at the bottom and above the on-screen
 * keyboard (visualViewport), and a focused field it would cover is scrolled
 * into view. md and up: nothing changes.
 */
export function useFullScreenSteps({
  phone,
  step,
  formRef,
  barRef,
}: {
  phone: boolean;
  step: number;
  formRef: RefObject<HTMLElement | null>;
  barRef: RefObject<HTMLElement | null>;
}) {
  // While the steps are on screen on a phone, the page drops its footer and bottom space (site-footer.tsx,
  // app/[locale]/layout.tsx). Set here, so it goes as soon as the form does, also when Next keeps the page
  // hidden after leaving it (its effects are cleaned up then).
  // A layout effect: set and cleared with the page's own commit, so the footer doesn't show for a
  // moment while the page slides.
  useLayoutEffect(() => {
    if (!phone) return;
    const root = document.documentElement;
    root.setAttribute("data-listing-steps", "");
    return () => root.removeAttribute("data-listing-steps");
  }, [phone]);

  // The fill: the screen's height below the form's top (at no scroll). Before this runs, CSS gives the
  // server's HTML the same layout (app/globals.css, Listing steps from the first frame).
  useLayoutEffect(() => {
    const form = formRef.current;
    if (!form) return;
    if (!phone) {
      form.style.minHeight = "";
      return;
    }
    // `slack`: a little extra while things move, so the pinned bar never lifts off the bottom between
    // a frame's move and its refit (the exact fit comes back once all is still).
    const fit = (slack = 0) => {
      const scroller = form.closest<HTMLElement>("[data-app-scroll]");
      const view = scroller?.getBoundingClientRect() ?? { top: 0, height: window.innerHeight };
      const top = form.getBoundingClientRect().top - view.top + (scroller?.scrollTop ?? window.scrollY);
      form.style.minHeight = `${Math.max(0, Math.round(view.height - top + slack))}px`;
    };
    const exact = () => fit();
    exact();
    window.addEventListener("resize", exact);
    // While the page moves after a step change (the page's header folds away from the second step on,
    // body-header.tsx, by its margin, not its size), refit every frame until nothing runs any more.
    let frame = 0;
    const until = performance.now() + 3000;
    const follow = () => {
      // Endless ones (a spinner) never finish: only the page's own movement counts.
      const moving =
        document.getAnimations().some((a) => a.playState === "running" && a.effect?.getComputedTiming().endTime !== Infinity) &&
        performance.now() < until;
      fit(moving ? 24 : 0);
      if (moving) frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    // Whatever sits above the form changes height too: refit as it does.
    const above = new ResizeObserver(exact);
    const scroller = form.closest("[data-app-scroll]");
    for (let n: Element | null = form; n && n !== scroller; n = n.parentElement) {
      for (let sib = n.previousElementSibling; sib; sib = sib.previousElementSibling) above.observe(sib);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", exact);
      above.disconnect();
    };
  }, [phone, step, formRef]);

  // Above the keyboard: the bar's bottom moves up onto the keyboard's top (measured from where it rests, so
  // whatever sits below the form, the bottom nav's space or the installed app's safe area, doesn't add a gap).
  // While the keyboard is up the bar drops its safe-area padding (data-keyboard; the home indicator is
  // under the keyboard).
  useEffect(() => {
    const vv = window.visualViewport;
    const bar = barRef.current;
    if (!phone || !vv || !bar) return;
    const lift = () => {
      const keyboard = window.innerHeight - vv.height - vv.offsetTop > 80;
      bar.style.transform = "";
      if (!keyboard) return void delete bar.dataset.keyboard;
      bar.dataset.keyboard = "";
      const over = bar.getBoundingClientRect().bottom - (vv.height + vv.offsetTop);
      bar.style.transform = over > 0 ? `translateY(${-over}px)` : "";
    };
    lift();
    vv.addEventListener("resize", lift);
    vv.addEventListener("scroll", lift);
    return () => {
      vv.removeEventListener("resize", lift);
      vv.removeEventListener("scroll", lift);
      bar.style.transform = "";
      delete bar.dataset.keyboard;
    };
  }, [phone, step, barRef]);

  // Keyboard focus is never left under the pinned bar (WCAG 2.4.11): the scroller keeps the bar's height
  // free at its bottom when it scrolls something into view.
  useLayoutEffect(() => {
    const bar = barRef.current;
    const scroller = formRef.current?.closest<HTMLElement>("[data-app-scroll]");
    if (!phone || !bar || !scroller) return;
    const pad = () => {
      scroller.style.scrollPaddingBottom = `${bar.offsetHeight}px`;
    };
    pad();
    const sized = new ResizeObserver(pad);
    sized.observe(bar);
    return () => {
      sized.disconnect();
      scroller.style.scrollPaddingBottom = "";
    };
  }, [phone, step, barRef, formRef]);

  // A control focused from the keyboard stays in sight above the bar: a button or checkbox at once, a text
  // field once the on-screen keyboard is up. The browser alone leaves a control under the sticky bar in place.
  useEffect(() => {
    const form = formRef.current;
    if (!phone || !form) return;
    let timer = 0;
    const onFocus = (e: FocusEvent) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || el === barRef.current || barRef.current?.contains(el)) return;
      // Keyboard focus only (WCAG 2.4.11 is about it). A text field always matches :focus-visible, also when
      // tapped, so it still comes out from under the keyboard; a tapped button or map doesn't move the page.
      if (!el.matches(":focus-visible")) return;
      const typed = el.matches("input:not([type=file]):not([type=checkbox]):not([type=radio]), textarea, [role=combobox]");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const vv = window.visualViewport;
        const barTop = barRef.current?.getBoundingClientRect().top ?? (vv ? vv.height + vv.offsetTop : window.innerHeight);
        const r = el.getBoundingClientRect();
        const over = r.bottom - (barTop - 12);
        if (over > 0) form.closest<HTMLElement>("[data-app-scroll]")?.scrollBy({ top: over });
      }, typed ? 320 : 0);
    };
    form.addEventListener("focusin", onFocus);
    return () => {
      window.clearTimeout(timer);
      form.removeEventListener("focusin", onFocus);
    };
  }, [phone, formRef, barRef]);
}
