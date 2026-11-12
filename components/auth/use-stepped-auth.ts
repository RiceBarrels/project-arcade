"use client";

import { startTransition, useActionState, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { leaveTo } from "@/components/auth/form-bits";
import { useStepFlow, type StepFlow } from "@/components/steps/use-step-flow";
import type { FormState } from "@/lib/auth/actions";
import { SEND_FAILED } from "@/lib/auth/rules";
import { clearSeen } from "@/lib/last-seen";

/** A step's checks: the msg() keys of its fields that fail, by input name (empty when it passes). */
export type StepCheck = (step: number, form: HTMLFormElement) => Record<string, string>;

/** A form field's current value, by name ("" when it isn't there). */
export const fieldValue = (form: HTMLFormElement, name: string) => {
  const el = form.elements.namedItem(name);
  return el instanceof HTMLInputElement ? el.value : "";
};

/**
 * After a failed check on the step on screen: focus its first field with an error, unless focus is
 * already there (a tap on Next keeps focus where it was, which on a phone may be nowhere). Within the
 * tap, so a phone opens its keyboard for it. A checkbox has no name until ticked: found by its id.
 */
function focusFirst(form: HTMLFormElement, errs: Record<string, string>) {
  for (const name of Object.keys(errs)) {
    const el = form.querySelector<HTMLElement>(`[data-auth-step] [name="${name}"]:not([type=hidden]), [data-auth-step] [id$="-${name}"][role=checkbox]`);
    if (el) {
      if (document.activeElement !== el) el.focus();
      return;
    }
  }
}

/**
 * Sign-in and sign-up, one question per step (docs/next-batch-plan.md, part A), on the shared step flow.
 * - Next runs on the form's submit event (Enter, the keyboard's Next/Go, the button): the step's checks
 *   (lib/auth/rules.ts, the same rules as the action) and then flow.next(), within the same event.
 * - The last step checks every step again (the browser's Forward can skip one), goes back to the
 *   earliest that fails, and otherwise clears this device's last-seen copies (a new sign-in) and sends.
 * - A server answer with field errors goes back to the earliest step with one (`fieldStep`); form
 *   errors stay on the last step. A server render after a post made before scripts loaded starts there.
 * - Success ({ to }, js=1): back past our own history entries, then a full load at the target.
 *   Busy until the page unloads.
 * - With scripts the last step calls the action itself (js=1), not through the form's action: a
 *   network failure or a server error then stays on the last step with everything typed kept, and shows
 *   the generic error, instead of reaching the error page. Before scripts load (or without them) the form
 *   posts to the action through useActionState, whose answer the page renders.
 */
export function useSteppedAuth({
  run,
  count,
  fieldStep,
  fallback,
  check,
}: {
  run: (prev: FormState, fd: FormData) => Promise<FormState>;
  count: number;
  /** The step each server field error belongs to, by input name. */
  fieldStep: Record<string, number>;
  /** Where to go if the returned target fails the same-site check. */
  fallback: string;
  check: StepCheck;
}) {
  // The form's own action, for a post made before scripts load; its answer comes back with the page.
  const [posted, action] = useActionState<FormState, FormData>(run, {});
  // The answers to sends made with scripts.
  const [sent, setSent] = useState<FormState | null>(null);
  const [sending, startSending] = useTransition();
  const state = sent ?? posted;
  const earliest = (fields: Record<string, string> | undefined) => {
    const steps = Object.keys(fields ?? {})
      .filter((k) => k in fieldStep)
      .map((k) => fieldStep[k]);
    return steps.length ? Math.min(...steps) : null;
  };
  const flow = useStepFlow({
    count,
    stateKey: "__paAuthStep",
    everyWidth: true,
    start: state.fields || state.error ? (earliest(state.fields) ?? count - 1) : 0,
  });

  // The errors on screen: a new server answer replaces them; passing a step, Back and "change" clear them.
  const [answer, setAnswer] = useState(state);
  const [errors, setErrors] = useState<Record<string, string>>(state.fields ?? {});
  const [formError, setFormError] = useState(state.error);
  if (answer !== state) {
    setAnswer(state);
    setErrors(state.fields ?? {});
    setFormError(state.error);
  }

  // A server answer with field errors: back to the earliest step that has one, silently.
  const handled = useRef(state);
  useEffect(() => {
    if (handled.current === state) return;
    handled.current = state;
    const k = earliest(state.fields);
    if (k !== null && k !== flow.step) void flow.jumpTo(k);
  });

  // Signed in or up: leave our history entries, then load the target.
  const to = state.to;
  useEffect(() => {
    if (!to) return;
    void flow.leave().then(() => leaveTo(to, fallback));
    // Once per answer; flow and fallback don't change what happens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to]);
  const pending = sending || !!to;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    const form = e.currentTarget;
    // Busy, or a second press while the new step is still coming in (a double Enter or tap): nothing,
    // so the step that just opened isn't checked, or sent, before anyone has seen it.
    if (pending || flow.moving()) {
      e.preventDefault();
      return;
    }
    if (!flow.last) {
      e.preventDefault();
      const errs = check(flow.step, form);
      setErrors(errs);
      setFormError(undefined);
      if (Object.keys(errs).length === 0) flow.next();
      else focusFirst(form, errs);
      return;
    }
    for (let s = 0; s < count; s++) {
      const errs = check(s, form);
      if (Object.keys(errs).length) {
        e.preventDefault();
        setErrors(errs);
        setFormError(undefined);
        // An earlier step (reached past with the browser's Forward): jumpTo focuses its field.
        if (s !== flow.step) void flow.jumpTo(s);
        else focusFirst(form, errs);
        return;
      }
    }
    e.preventDefault();
    setErrors({});
    setFormError(undefined);
    // A new sign-in: no copy of another session's pages stays on this device.
    clearSeen();
    const fd = new FormData(form);
    fd.set("js", "1");
    startSending(async () => {
      let answer: FormState;
      try {
        answer = await run({}, fd);
      } catch {
        // Offline, timed out, or the server failed: nothing was decided; try again from here.
        answer = { error: SEND_FAILED };
      }
      startTransition(() => setSent(answer));
    });
  }

  // Back and "change" clear what's shown, in the same render as the step change; not when the press is
  // ignored (a step still coming in), so the step on screen keeps its errors.
  const stepFlow: StepFlow = {
    ...flow,
    back: () => {
      if (flow.moving()) return;
      setErrors({});
      setFormError(undefined);
      flow.back();
    },
  };

  return { state, action, flow: stepFlow, errors, formError, pending, onSubmit };
}
