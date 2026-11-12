"use client";

import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import type { StepFlow } from "@/components/steps/use-step-flow";

// Sign-in and sign-up, one question at a time (docs/next-batch plan, part A),
// inside the form's own <form> (login-form.tsx, signup-form.tsx own the fields,
// the checks and the action; this owns the steps around them).
// - Every step stays mounted (what was typed stays put); the ones not current
//   are hidden (display: none, so out of the tab order and unheard). The
//   buttons sit right under the current step's fields (owner, 2026-11-06), so
//   they move when a step of another height opens: the tap swallow below
//   keeps a double tap from acting on what the new step put under the finger.
//   The server's page shows the first one alone; without scripts every step
//   and the final button show (noscript style below), so the form still
//   works as one page. (A class, not the hidden attribute: the theme's
//   [hidden] rule is an !important in a cascade layer, which no plain rule
//   can undo.)
// - One submit button, under the fields, outside the steps: "Next" (or the
//   step's own nextLabel) until the last step. The form's onSubmit moves on
//   (flow.next()) or sends. Back, from the second step on, is a plain button
//   beside it.
// - Just after a step opens or the form is submitted (SWALLOW_MS), a tap
//   anywhere in the form does nothing, except in a text field: it is the
//   press before, twice (a double tap), so it never ticks a checkbox, follows
//   a link or submits, whatever the new step (or a submit's error text) put
//   where the button was (4号 B1). Consent only ever comes from a tap of its
//   own. Keys still work (a click from the keyboard is deliberate).
// - Focus: each step's first field takes it as the step opens, within the same
//   tap (flow.next() renders the step at once), so an iPhone keeps its
//   keyboard up. The buttons and "change" never take focus from the field on a
//   tap (mousedown); the keyboard reaches them as usual.
// - Enter that only confirms an input method's composition never submits.

export type AuthStep = {
  /** Stable, for keys and data-auth-step (never data-step: that's the listing form's). */
  id: string;
  /** The step's question, its heading. */
  question: string;
  /**
   * Shows the identity line (the email typed on this page, with "change") above the fields. "change"
   * goes back to the first step: one step back (slid, focus within the tap) from the step right after
   * it, else straight there (jumpTo).
   */
  identity?: boolean;
  /** The step's fields. Its first focusable element is its main field; `countId` goes in that field's aria-describedby. */
  content: (ids: { countId: string }) => ReactNode;
  /** The button's words on this step when it isn't the last (an optional step's "Skip" while empty); else "Next". */
  nextLabel?: string;
};

/** Keeps focus where it is on a tap (the field, so the on-screen keyboard stays up). */
const keepFocus = (e: MouseEvent) => e.preventDefault();

/** How long after a step opens (or a submit) a tap counts as the one before, twice (4号 B1: a double tap ticked the terms at 400 ms). */
const SWALLOW_MS = 650;

const FIELD =
  "input:not([type=hidden]):not([tabindex='-1']):not([aria-hidden=true]), select, textarea, button[role=checkbox], [tabindex]:not([tabindex='-1'])";
const TYPED = "input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea";

export function AuthSteps({
  flow,
  steps,
  submitLabel,
  pendingLabel,
  pending,
  identity,
  formError,
  footer,
}: {
  flow: StepFlow;
  steps: AuthStep[];
  /** The last step's button ("Sign in", "Create account"); `pendingLabel` while it works. */
  submitLabel: string;
  pendingLabel: string;
  /** The action running, or the page leaving after it: every button stays off until the page unloads. */
  pending: boolean;
  /** The line shown on steps with `identity` (the email in a <bdi dir="auto">), and "change"'s label. */
  identity?: { line: ReactNode; changeLabel: string };
  /** The form's error (FormError, role=alert), on every step, above the buttons. */
  formError?: ReactNode;
  /** Under the buttons (the links to the other forms). */
  footer?: ReactNode;
}) {
  const t = useT();
  const { step, back, jumpTo, motionRef } = flow;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const stepsRef = useRef<HTMLDivElement>(null);
  const countId = (i: number) => `${uid}-count-${i}`;

  // The step that opened: its first field takes focus (inside the tap that moved it). Not on arrival.
  const shownStep = useRef(step);
  const openedAt = useRef(-Infinity);
  useLayoutEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    openedAt.current = performance.now();
    const section = stepsRef.current?.querySelector<HTMLElement>(`[data-auth-step="${steps[step]?.id}"]`);
    section?.querySelector<HTMLElement>(FIELD)?.focus();
  }, [step, steps]);

  // A tap just after a step opened or a submit: swallowed before anything in the form sees it (capture, on
  // the form, so React's handlers, a link and the submit button never get it). A text field keeps its tap
  // (it only focuses). Taps only: a click from the keyboard (detail 0) is deliberate. A swallowed tap on
  // the submit button submits nothing, so it never extends the window.
  useEffect(() => {
    const form = stepsRef.current?.closest("form");
    if (!form) return;
    const swallow = (e: globalThis.MouseEvent) => {
      if (e.detail === 0 || performance.now() - openedAt.current > SWALLOW_MS) return;
      if (e.target instanceof Element && e.target.closest(TYPED)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const submitted = () => (openedAt.current = performance.now());
    form.addEventListener("click", swallow, true);
    form.addEventListener("submit", submitted, true);
    return () => {
      form.removeEventListener("click", swallow, true);
      form.removeEventListener("submit", submitted, true);
    };
  }, []);

  // The on-screen keyboard's Enter key: "Next" on the way, "Go" on the last step.
  const ids = steps.map((s) => s.id).join(" ");
  useEffect(() => {
    const root = stepsRef.current;
    if (!root) return;
    const all = ids.split(" ");
    all.forEach((id, i) => {
      for (const el of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(`[data-auth-step="${id}"] :is(${TYPED})`)) {
        el.enterKeyHint = i === all.length - 1 ? "go" : "next";
      }
    });
  }, [ids]);

  /** Enter that confirms an input method's composition (Safari reports it as 229 after it ends). */
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault();
  }

  const last = step === steps.length - 1;

  return (
    <>
      {/* Without scripts: every step, without the parts that need them, and the final button's words. */}
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>[data-auth-step]{display:block}[data-auth-step]+[data-auth-step]{margin-top:calc(var(--spacing)*5)}[data-auth-identity],[data-auth-back],[data-auth-label=next]{display:none}[data-auth-label=final]{display:inline}</style>",
        }}
      />
      <div ref={stepsRef} onKeyDown={onKeyDown}>
        <div ref={motionRef as RefObject<HTMLDivElement | null>} data-auth-steps="">
          {steps.map((s, i) => (
            <section
              key={s.id}
              data-auth-step={s.id}
              aria-labelledby={`${uid}-q-${i}`}
              className={cn("space-y-5", i !== step && "hidden")}
            >
              <h2 id={`${uid}-q-${i}`} className="text-2xl font-bold leading-tight">
                {s.question}
              </h2>
              <p id={countId(i)} className="sr-only">
                {t("Step {n} of {total}", { n: i + 1, total: steps.length })}
              </p>
              {s.identity && identity && (
                <p data-auth-identity="" className="flex flex-wrap items-center gap-x-2 text-sm">
                  <span className="min-w-0 break-all">{identity.line}</span>
                  <Button type="button" variant="link" className="px-0 font-bold text-foreground underline" disabled={pending} onMouseDown={keepFocus} onClick={() => (step === 1 ? back() : void jumpTo(0))}>
                    {identity.changeLabel}
                  </Button>
                </p>
              )}
              {s.content({ countId: countId(i) })}
            </section>
          ))}
        </div>
      </div>
      {formError}
      <div className="flex flex-col gap-3">
        <Button type="submit" size="lg" className="w-full" disabled={pending} onMouseDown={keepFocus}>
          {last ? (
            pending ? pendingLabel : submitLabel
          ) : (
            <>
              <span data-auth-label="next">{steps[step]?.nextLabel ?? t("Next")}</span>
              <span data-auth-label="final" className="hidden">
                {submitLabel}
              </span>
            </>
          )}
        </Button>
        {step > 0 && (
          <Button type="button" variant="outline" size="lg" className="w-full" data-auth-back="" disabled={pending} onMouseDown={keepFocus} onClick={back}>
            {t("Back")}
          </Button>
        )}
      </div>
      {footer}
    </>
  );
}
