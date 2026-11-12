"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useT } from "@/i18n/client";
import { historyDepth, markStepBack, takeStepBack } from "@/components/mobile/nav-effects";

// A form asked one question at a time, on one page (the listing form on phones,
// components/listing/wizard.tsx; sign-in and sign-up at every width,
// components/auth/steps.tsx).
// - Every step stays in the page: only the current one shows, so what was typed
//   stays where it is between steps.
// - History: each step after the first is its own entry (native pushState,
//   which Next keeps in step with the router without a new page), with the same
//   URL: the step is only in the entry's state (`stateKey`), never in the
//   address. Back from the first step leaves the page as usual.
// - Each entry also holds how many of the form's entries lie below it, down to
//   the page's own (`${stateKey}Depth`; Next may rewrite an entry's state, so
//   the count is kept here too). Leaving goes back past all of them at once.
// - A reload on a step entry has nothing to show there yet: the form starts
//   over on that entry, which keeps its count. The entries below it are stale:
//   one Back from there leaves the page (the browser's, the system's and the
//   top bar's alike), and leave() passes them too.
// - Motion: a move forward slides the new step in from the end, ours back from
//   the start (mirrored right to left); a short fade instead under Reduce
//   Motion. The browser's own Back and a swipe change the step at once (the
//   browser animates those); our Back buttons mark the move first
//   (markStepBack, components/mobile/nav-effects.tsx).
// - `fadeOut` (the listing form): the current step fades out first, then the
//   new one comes in, all driven by history. Without it (sign-in, sign-up) the
//   new step is in the page within the tap itself, so focus moves into its
//   field inside the same gesture and an iPhone keeps its keyboard up; those
//   flows move one step at a time (next, back, jumpTo).

const PHONE = "(width < 48rem)";
const subscribePhone = (onChange: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** Below md, after hydration (the server renders for both: CSS does the hiding). */
export function usePhone() {
  return usePhoneKnown() ?? false;
}

/** Below md (true), from md up (false), or not known yet (null: the server's page, and hydration). */
export function usePhoneKnown() {
  return useSyncExternalStore<boolean | null>(subscribePhone, () => window.matchMedia(PHONE).matches, () => null);
}

type How = "push" | "back" | "jump" | "init";

type Entry = {
  step: number;
  /** Opened from the last step (an overview), to go back to it when done. */
  fromLast: boolean;
  /** Shown by our own slide (Next, our Back), not at once: the listing form's phone bar moves with it only then. */
  slid?: boolean;
};

/** The site's motion (app/globals.css, Motion): a duration in ms, and an easing. */
function motion(name: string, fallback: number) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(v);
  if (!Number.isFinite(n)) return fallback;
  return v.endsWith("ms") ? n : v.endsWith("s") ? n * 1000 : fallback;
}
const easing = (name: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The page's own address (the listing form's old ?step from before is dropped). */
function pageUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete("step");
  return url.pathname + url.search + url.hash;
}

const ownState = () => ({ ...((window.history.state as Record<string, unknown> | null) ?? {}) });

/**
 * The step flow.
 * - `count`: how many steps. `stateKey`: the history state key of a step entry
 *   (the listing form's "__paStep" is read by the top bar too:
 *   components/mobile/top-bar.tsx).
 * - `everyWidth`: steps at every width (else below md only; from md up every
 *   step shows and nothing moves).
 * - `start`: where a fresh visit begins (0; the listing form's overview when
 *   editing; a form whose server answer found a problem on a later step).
 * - `motionRef`: the element that slides (else the returned one, to attach).
 * - `onShown(step, how)`: after a step is on screen ("init": the first one,
 *   only when it isn't step 0).
 */
export function useStepFlow({
  count,
  stateKey,
  everyWidth = false,
  start = 0,
  motionRef: givenRef,
  onShown,
  fadeOut = false,
  restartOnLeave = false,
}: {
  count: number;
  stateKey: string;
  everyWidth?: boolean;
  start?: number;
  motionRef?: RefObject<HTMLElement | null>;
  onShown?: (step: number, how: How) => void;
  /** The current step fades out before the next comes in (the listing form). */
  fadeOut?: boolean;
  /** After leave(), show `start` again (the listing form; sign-in keeps its step while the next page loads). */
  restartOnLeave?: boolean;
}) {
  const t = useT();
  const phone = usePhone();
  const active = everyWidth || phone;
  const depthKey = `${stateKey}Depth`;
  const fromKey = `${stateKey}FromLast`;
  const clamp = useCallback((n: number) => Math.max(0, Math.min(count - 1, n)), [count]);

  const ownRef = useRef<HTMLElement | null>(null);
  const motionRef = givenRef ?? ownRef;

  const [entry, setEntry] = useState<Entry>({ step: clamp(start), fromLast: false });
  // The entry on screen, for moves made within a tap (a flushSync'd move updates it before it returns).
  const shownEntry = useRef(entry);
  useLayoutEffect(() => {
    shownEntry.current = entry;
  });
  // A step change to animate in once its DOM is there: the direction (1 forward, -1 back) and why.
  const pending = useRef<{ dir: 1 | -1 | 0; how: How } | null>(clamp(start) === 0 ? null : { dir: 0, how: "init" });
  const running = useRef<Animation[]>([]);
  // A faded step change on its way (a second Next in its fade would push the same step twice).
  // Without the fade, a step still sliding in (sliding(), below) guards the same way.
  const changing = useRef(false);
  const shown = useRef(onShown);
  useEffect(() => {
    shown.current = onShown;
  });

  // The form's entries above the page's own: where the current one is (`depth`), where the form
  // (re)started (`base`, above 0 after a reload on a step entry), and the step that start shows.
  const depth = useRef(0);
  const base = useRef(0);
  const baseStep = useRef(clamp(start));
  // The site's own history depth (nav-effects.tsx) of the entry the form (re)started on: it survives
  // Next's rewrites of an entry's state, so an entry below it is known as stale.
  const siteBase = useRef(0);
  // Our own history moves still on their way: a silent go(-n) (leave, jumpTo), or a Back already shown.
  const landed = useRef<(() => void) | null>(null);
  const expectBack = useRef(false);
  const skipping = useRef(false);
  const url = useRef("");

  const readStep = useCallback(() => {
    const s = window.history.state as Record<string, unknown> | null;
    return typeof s?.[stateKey] === "number" ? clamp(s[stateKey] as number) : null;
  }, [stateKey, clamp]);
  const readDepth = useCallback(() => {
    const d = (window.history.state as Record<string, unknown> | null)?.[depthKey];
    return typeof d === "number" && d >= 0 ? d : null;
  }, [depthKey]);

  // On arrival: a fresh visit never resumes a step it has no answers for. The entry keeps its count.
  // Only once: when Next shows this page again (Back to it), its effects run again, but the form
  // still holds its answers and its step.
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current) return;
    arrived.current = true;
    url.current = window.location.pathname + window.location.search;
    depth.current = base.current = readDepth() ?? 0;
    siteBase.current = historyDepth();
    const state = ownState();
    if (!(stateKey in state) && !(fromKey in state) && !new URL(window.location.href).searchParams.has("step")) return;
    delete state[stateKey];
    delete state[fromKey];
    window.history.replaceState(state, "", pageUrl());
  }, [stateKey, fromKey, readDepth]);

  /**
   * Without the fade: a step still coming in (its slide, or its fade under Reduce Motion). A second tap
   * or Enter in that moment is the same press twice, never a move of its own (it would skip a step
   * unseen). (With the fade, `changing` guards the fade out; the listing form keeps its own timing.)
   */
  const sliding = useCallback(() => !fadeOut && running.current.some((a) => a.playState === "running"), [fadeOut]);

  const stop = useCallback(() => {
    for (const a of running.current) a.cancel();
    running.current = [];
  }, []);
  const slideX = useCallback((dir: 1 | -1) => (t.dir === "rtl" ? -1 : 1) * dir * 24, [t.dir]);

  /**
   * Shows `next`: faded out first (fadeOut, dir not 0), or at once. `now`: in the page before this
   * returns (a tap's move: focus can follow inside the same gesture).
   */
  const show = useCallback(
    (next: Entry, dir: 1 | -1 | 0, how: Exclude<How, "init">, now = false) => {
      stop();
      const el = motionRef.current;
      if (!fadeOut || !el || dir === 0) {
        changing.current = false;
        const commit = () => {
          pending.current = { dir, how };
          setEntry({ ...next, slid: dir !== 0 });
        };
        if (now) flushSync(commit);
        else commit();
        return;
      }
      changing.current = true;
      // Out towards where it goes (the start when moving forward), then the new step in from the other side.
      const out = el.animate(
        reduce() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none", opacity: 1 }, { transform: `translateX(${-slideX(dir)}px)`, opacity: 0 }],
        { duration: motion("--motion-duration-fade", 150), easing: "ease-in", fill: "forwards" },
      );
      running.current = [out];
      out.onfinish = () => {
        pending.current = { dir, how };
        setEntry({ ...next, slid: true });
      };
    },
    [motionRef, fadeOut, slideX, stop],
  );

  // The new step is in the DOM: slide it in (before paint), then hand over.
  useLayoutEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    const el = motionRef.current;
    const out = running.current;
    if (el && p.dir !== 0) {
      const enter = el.animate(
        reduce() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateX(${slideX(p.dir)}px)`, opacity: 0 }, { transform: "none", opacity: 1 }],
        reduce()
          ? { duration: motion("--motion-duration-fade", 150), easing: "ease-out" }
          : { duration: motion("--motion-duration-fast", 365), easing: easing("--motion-spring", "cubic-bezier(0.3, 0.55, 0.05, 1)") },
      );
      running.current = [enter];
    }
    for (const a of out) a.cancel();
    changing.current = false;
    shown.current?.(entry.step, p.how);
  }, [entry, motionRef, slideX]);

  /** Back `n` of the form's own entries, silently: resolved by the popstate, or after a moment if none comes. */
  const goBack = useCallback(
    (n: number) =>
      new Promise<void>((resolve) => {
        if (n <= 0) return resolve();
        let timer = 0;
        const done = () => {
          if (landed.current !== done) return;
          landed.current = null;
          window.clearTimeout(timer);
          resolve();
        };
        landed.current = done;
        timer = window.setTimeout(done, 800);
        window.history.go(-n);
      }),
    [],
  );

  // History moves: ours (marked) slide back; the browser's own are instant.
  useEffect(() => {
    function onPop() {
      if (landed.current) {
        takeStepBack();
        landed.current();
        return;
      }
      // The landing of that skip (below), on the page before.
      if (skipping.current) {
        skipping.current = false;
        return;
      }
      // Our own Back, already on screen (it moved within the tap): history only catches up.
      if (expectBack.current) {
        expectBack.current = false;
        takeStepBack();
        const at = readStep();
        if (at !== null && at !== shownEntry.current.step) show({ step: at, fromLast: false }, 0, "jump");
        return;
      }
      // Below where the form restarted after a reload, on this page: stale entries. One Back leaves the
      // page, past them and the page's own entry.
      const below = siteBase.current - historyDepth();
      const samePage = window.location.pathname + window.location.search === url.current;
      if (base.current > 0 && samePage && below > 0 && below <= base.current) {
        skipping.current = true;
        takeStepBack();
        window.history.go(-(base.current - below + 1));
        return;
      }
      // A faded step change still on its way (Next, then Back within its fade): it stops, and history
      // decides which step shows, so the step shown and the history entry never disagree.
      if (changing.current) {
        stop();
        pending.current = null;
        changing.current = false;
      }
      // An entry that says where it is (one rewritten by Next doesn't; then where the form started is meant).
      depth.current = readDepth() ?? base.current;
      const animate = takeStepBack();
      const s = window.history.state as Record<string, unknown> | null;
      const next: Entry = { step: readStep() ?? baseStep.current, fromLast: s?.[fromKey] === true };
      setEntry((cur) => {
        if (cur.step === next.step && cur.fromLast === next.fromLast) return cur;
        const dir = !animate ? 0 : next.step < cur.step ? -1 : 1;
        // Deferred: show() may animate first, then sets the entry.
        queueMicrotask(() => show(next, dir, animate ? "back" : "jump"));
        return cur;
      });
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [show, stop, readStep, readDepth, fromKey]);

  const push = useCallback(
    (step: number, fromLast = false) => {
      depth.current += 1;
      window.history.pushState({ [stateKey]: step, [fromKey]: fromLast, [depthKey]: depth.current }, "", pageUrl());
    },
    [stateKey, fromKey, depthKey],
  );

  /** A step, as a history entry of its own (the listing form: also from the overview to a row's step). */
  const goTo = useCallback(
    (step: number, opts: { fromLast?: boolean } = {}) => {
      if (!active || changing.current || sliding()) return false;
      const target = clamp(step);
      const next = { step: target, fromLast: opts.fromLast === true };
      push(target, next.fromLast);
      show(next, target >= shownEntry.current.step ? 1 : -1, "push", !fadeOut);
      return true;
    },
    [active, clamp, push, show, fadeOut, sliding],
  );

  /**
   * The next step. Call it straight from the tap or the submit (no await before it). False when it
   * didn't move (the last step, or the step before still coming in: the same press twice).
   */
  const next = useCallback(() => {
    const cur = shownEntry.current.step;
    return cur < count - 1 ? goTo(cur + 1) : false;
  }, [count, goTo]);

  /** Our own Back (and the shown email's "change"): one step back, slid. */
  const back = useCallback(() => {
    if (changing.current || sliding()) return;
    if (fadeOut) {
      markStepBack();
      window.history.back();
      return;
    }
    const cur = shownEntry.current.step;
    if (cur === 0) return void window.history.back();
    const prev = { step: cur - 1, fromLast: false };
    if (depth.current > base.current) {
      // Shown now (focus moves within the tap), then history catches up.
      expectBack.current = true;
      depth.current -= 1;
      show(prev, -1, "back", true);
      window.history.back();
      return;
    }
    // The form's first entry shows a later step (it opened there): step back on the same entry.
    baseStep.current = prev.step;
    window.history.replaceState(
      { ...ownState(), [stateKey]: prev.step, [fromKey]: false, [depthKey]: depth.current },
      "",
      pageUrl(),
    );
    show(prev, -1, "back", true);
  }, [fadeOut, show, stateKey, fromKey, depthKey, sliding]);

  /**
   * Straight to `step`, silently (no motion): a server answer's first problem. The form's own entries
   * stay right, so Back goes on from there; stale ones from before a reload are never entered.
   */
  const jumpTo = useCallback(
    async (step: number) => {
      const target = clamp(step);
      const cur = shownEntry.current.step;
      if (target === cur) return;
      // One step per entry from where the form started: entry `base + i` shows `baseStep + i`.
      const at = depth.current - base.current;
      const i = target - baseStep.current;
      if (i > at) {
        for (let s = cur + 1; s <= target; s++) push(s);
      } else {
        await goBack(at - Math.max(0, i));
        depth.current = base.current + Math.max(0, i);
        if (i < 0) {
          baseStep.current = target;
          window.history.replaceState({ ...ownState(), [stateKey]: target, [fromKey]: false, [depthKey]: depth.current }, "", pageUrl());
        }
      }
      show({ step: target, fromLast: false }, 0, "jump");
    },
    [clamp, push, goBack, show, stateKey, fromKey, depthKey],
  );

  /**
   * Leaving the flow (published, signed in): back past every entry the form pushed, stale ones
   * included, in one go and silently, so the next Back leaves the page instead of stepping through
   * old steps. The step on screen stays (unless `restartOnLeave`).
   */
  const leave = useCallback(async () => {
    const n = depth.current;
    if (n === 0) return;
    await goBack(n);
    depth.current = base.current = 0;
    siteBase.current = historyDepth();
    if (!restartOnLeave) {
      baseStep.current = shownEntry.current.step;
      return;
    }
    // Quietly (no onShown: what replaces the form takes over).
    baseStep.current = clamp(start);
    stop();
    pending.current = null;
    changing.current = false;
    setEntry({ step: baseStep.current, fromLast: false });
  }, [goBack, restartOnLeave, clamp, start, stop]);

  /** Where the flow is in its history (entries above the page's own): it changes with every move, at once. */
  const position = useCallback(() => depth.current, []);

  /**
   * A step change still on its way (fading out, or the new step coming in): a press now is the last
   * one again. A form checks it first on submit and does nothing, so the step that just opened isn't
   * checked (and its errors shown) by a double tap meant for the one before.
   */
  const moving = useCallback(() => changing.current || sliding(), [sliding]);

  return {
    /** Below md (the listing form uses it for its phone layout). */
    phone,
    /** Steps in use at this width. */
    active,
    step: entry.step,
    count,
    last: entry.step === count - 1,
    fromLast: entry.fromLast,
    slid: entry.slid === true,
    next,
    back,
    goTo,
    jumpTo,
    leave,
    position,
    moving,
    motionRef,
  };
}

export type StepFlow = ReturnType<typeof useStepFlow>;
