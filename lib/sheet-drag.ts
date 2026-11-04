import { useCallback, useRef, type Ref } from "react";

// Drag down to close a phone bottom sheet (the shadcn Dialog on phones,
// components/ui/dialog.tsx). Apple's fluid-sheet behaviour with Pointer Events
// and the Web Animations API, no package:
// - It never fights scrolling or a carousel. The gesture is read after 6px
//   of movement: sideways is a scroll or a carousel swipe (Embla), never the
//   sheet's; a
//   drag starts only when the finger moves down while the sheet, and every
//   scroll area under the finger, is scrolled to the top (or up, when there
//   is nothing to scroll); any other gesture scrolls as usual. Form fields are
//   left alone.
// - After 10px the sheet follows the finger 1:1 from where it was grabbed.
//   Pulled up past its resting place it resists more and more
//   (rubber-banding) and never shows a gap: it reaches --motion-sheet-overdrag
//   below the screen (globals.css).
// - On release, where it would come to rest is projected from the finger's
//   speed (Apple's projection). Past half its height it closes, otherwise it
//   springs back. Closing starts at the finger's speed; springing back keeps
//   only speed toward its place (none from a rubber-band pull, which would
//   overshoot past the edge). The spring is the --motion-gesture-* tokens.
// - A sheet that is still moving (opening, springing back) is caught where it
//   is on screen when touched.
// - Opened again, or closed some other way (Escape, the close button), while
//   the drag's animation runs: the animation stops and CSS takes over from
//   where the sheet is, so it never stays off screen or half-dragged.
// - Browsers without CSS linear() (Safari before 17.2) get the token curve
//   (a cubic-bezier) instead of the generated spring.
// - Reduce Motion: no momentum animation; it just closes (the usual fade) or
//   returns in place.
// Keyboard and screen-reader users close it as before (Escape, close button).
// Touch and pen only: with a mouse, dragging inside a dialog selects text.

const DECIDE = 6; // px of movement before telling a drag from a scroll
const HYSTERESIS = 10; // px of movement before the sheet starts to follow
const DECELERATION = 0.998; // Apple's normal scroll deceleration rate
const RUBBER_BAND = 0.55; // Apple's rubber-band constant
const VELOCITY_WINDOW = 100; // ms of pointer history used for the release speed
const FORM_FIELD = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

/** Apple's projection: how far something moving at `velocity` (px/s) travels before it stops. */
function project(velocity: number) {
  return ((velocity / 1000) * DECELERATION) / (1 - DECELERATION);
}

/** Resistance past a boundary: follows less the further it goes, never beyond `limit`. */
function rubberBand(overshoot: number, limit: number) {
  return (overshoot * limit * RUBBER_BAND) / (limit + RUBBER_BAND * overshoot);
}

let linearSupport: boolean | null = null;
function supportsLinear() {
  linearSupport ??= typeof CSS !== "undefined" && CSS.supports("transition-timing-function", "linear(0, 1)");
  return linearSupport;
}

/**
 * A spring from 0 to 1 (damping ratio + response in seconds, as in
 * globals.css), starting at speed `v0` in distances per second, as a CSS
 * linear() easing; without linear() support, the --motion-spring token (a
 * cubic-bezier there) over the same duration.
 */
function springEasing(damping: number, response: number, v0: number) {
  const w = (2 * Math.PI) / response;
  let offset: (t: number) => number; // position minus target; starts at -1
  if (damping >= 1) {
    const b = v0 - w;
    offset = (t) => (-1 + b * t) * Math.exp(-w * t);
  } else {
    const wd = w * Math.sqrt(1 - damping * damping);
    const b = (v0 - damping * w) / wd;
    offset = (t) => Math.exp(-damping * w * t) * (-Math.cos(wd * t) + b * Math.sin(wd * t));
  }
  // Runs until it stays within 0.1% of the target.
  let end = 0;
  for (let t = 0; t <= 3; t += 0.001) if (Math.abs(offset(t)) > 0.001) end = t;
  end = Math.max(end, 0.05);
  const duration = Math.round(end * 1000);
  if (!supportsLinear()) {
    const token = getComputedStyle(document.documentElement).getPropertyValue("--motion-spring").trim();
    return { easing: token || "ease-out", duration };
  }
  const steps = Math.max(10, Math.ceil(end * 60));
  const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : +(1 + offset((i / steps) * end)).toFixed(4)));
  return { easing: `linear(${points.join(", ")})`, duration };
}

function gestureSpring() {
  const css = getComputedStyle(document.documentElement);
  const damping = parseFloat(css.getPropertyValue("--motion-gesture-damping"));
  const response = parseFloat(css.getPropertyValue("--motion-gesture-response"));
  return { damping: Number.isFinite(damping) ? damping : 1, response: response > 0 ? response : 0.3 };
}

/** The sheet's offset on screen right now (mid-animation included). */
function offsetOf(el: HTMLElement) {
  const transform = getComputedStyle(el).transform;
  return transform && transform !== "none" ? new DOMMatrixReadOnly(transform).m42 : 0;
}

/** A CSS transition moving the sheet right now (it is opening or closing). */
function cssMoving(el: HTMLElement) {
  return el.getAnimations().some((a) => a instanceof CSSTransition && a.transitionProperty === "transform" && a.playState === "running");
}

/** Wires drag-to-close into `sheet`; `close` closes the dialog. Returns the cleanup. */
export function attachSheetDrag(sheet: HTMLElement, close: () => void) {
  let pointerId: number | null = null;
  let state: "idle" | "pending" | "claimed" | "dragging" = "idle";
  let downTarget: Element | null = null;
  let startX = 0;
  let startY = 0;
  let originY = 0; // finger position when the sheet started to follow
  let baseY = 0; // sheet offset at that moment
  let captured = false;
  let caught = false; // touched while moving (opening, springing back)
  let history: { t: number; y: number }[] = [];
  let animation: Animation | null = null;
  let dismissing = false; // this drag closed the dialog
  let lastState = sheet.dataset.state;

  const isPhone = () => window.matchMedia("(width < 48rem)").matches;
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The dialog's dimming: portalled right before the sheet, or else the last one open.
  const overlay = () => {
    const prev = sheet.previousElementSibling;
    if (prev instanceof HTMLElement && prev.dataset.slot === "dialog-overlay") return prev;
    const open = document.querySelectorAll<HTMLElement>('[data-slot="dialog-overlay"][data-state="open"]');
    return open[open.length - 1] ?? null;
  };
  // How far the sheet reaches below the screen (globals.css: bottom is minus --motion-sheet-overdrag).
  const overdrag = () => Math.max(0, -parseFloat(getComputedStyle(sheet).bottom) || 0);
  const visibleHeight = () => Math.max(1, sheet.offsetHeight - overdrag());

  /** Scroll areas from the finger up to the sheet: is any scrolled down, can any scroll at all. */
  function scrollState(target: Element | null) {
    let scrolled = false;
    let scrollable = false;
    for (let el = target; el; el = el.parentElement) {
      if (el.scrollTop > 0) scrolled = true;
      if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) scrollable = true;
      if (el === sheet) break;
    }
    return { scrolled, scrollable };
  }

  function follow(y: number) {
    const shown = y >= 0 ? y : -rubberBand(-y, overdrag());
    sheet.style.transform = `translateY(${shown}px)`;
    const dim = overlay();
    if (dim) dim.style.opacity = String(1 - Math.min(Math.max(shown, 0) / visibleHeight(), 1));
  }

  /** Holds the sheet where it is on screen and lets the finger move it from there. */
  function startFollowing(clientY: number) {
    const y = offsetOf(sheet);
    animation?.cancel();
    animation = null;
    state = "dragging";
    captured = false;
    originY = clientY;
    baseY = y;
    // Track the finger directly: no CSS transition lagging behind it.
    sheet.style.transition = "none";
    sheet.style.transform = `translateY(${y}px)`;
    const dim = overlay();
    if (dim) dim.style.transition = "none";
  }

  /** The overlay goes back to its CSS (open or closed) through its own transition. */
  function releaseOverlay() {
    const dim = overlay();
    if (!dim) return;
    dim.style.transition = "";
    dim.style.opacity = "";
  }

  /**
   * Hands the sheet back to CSS from where it is on screen: the dialog was
   * opened again or closed some other way while the drag's animation ran.
   */
  function handBackToCss() {
    if (animation) {
      const y = offsetOf(sheet);
      animation.cancel();
      animation = null;
      sheet.style.transition = "none";
      sheet.style.transform = `translateY(${y}px)`;
      void getComputedStyle(sheet).transform; // apply it, then let CSS transition on from there
    }
    sheet.style.transition = "";
    sheet.style.transform = "";
    sheet.style.removeProperty("--motion-hold-duration");
    releaseOverlay();
    pointerId = null;
    state = "idle";
  }

  function velocity(at: number) {
    const recent = history.filter((p) => p.t >= at - VELOCITY_WINDOW);
    if (recent.length < 2) return 0;
    const first = recent[0];
    const last = recent[recent.length - 1];
    const dt = last.t - first.t;
    return dt > 0 ? ((last.y - first.y) / dt) * 1000 : 0;
  }

  function release(speed: number, rest = false) {
    const y = offsetOf(sheet);
    const height = visibleHeight();
    const shouldClose = !rest && y + project(speed) > height / 2;
    if (reduceMotion()) {
      if (shouldClose) {
        // Stays where it was let go and fades out (the closed state's opacity).
        sheet.style.transition = "";
        dismissing = true;
        close();
      } else {
        sheet.style.transform = "";
        void getComputedStyle(sheet).transform; // apply it before the transition is back
        sheet.style.transition = "";
      }
      releaseOverlay();
      return;
    }
    const target = shouldClose ? sheet.offsetHeight : 0;
    const distance = target - y;
    if (Math.abs(distance) < 1) {
      sheet.style.transform = "";
      sheet.style.transition = "";
      releaseOverlay();
      return;
    }
    // Closing keeps the finger's speed. Springing back keeps only speed toward
    // its place, and none from a rubber-band pull (y < 0).
    const handed = shouldClose ? speed : y < 0 || Math.sign(speed) !== Math.sign(distance) ? 0 : speed;
    const { damping, response } = gestureSpring();
    const v0 = Math.max(-20, Math.min(20, handed / distance));
    const { easing, duration } = springEasing(damping, response, v0);
    const frames = [{ transform: `translateY(${y}px)` }, { transform: `translateY(${target}px)` }];
    let next: Animation | null = null;
    try {
      next = sheet.animate(frames, { duration, easing, fill: shouldClose ? "forwards" : "none" });
    } catch {
      next = null; // no animation: CSS (or the jump below) finishes the move
    }
    animation = next;
    if (shouldClose) {
      // Stay mounted until the sheet is off screen (globals.css motion-hold).
      if (next) sheet.style.setProperty("--motion-hold-duration", `${duration}ms`);
      else {
        // Hand over to the closed state's CSS transition, from where it is.
        sheet.style.transition = "";
        sheet.style.transform = "";
      }
      dismissing = true;
      close();
    } else {
      sheet.style.transform = "";
      if (!next) sheet.style.transition = "";
      next?.finished.then(
        () => {
          if (animation !== next) return;
          animation = null;
          sheet.style.transition = "";
        },
        () => {}, // cancelled: grabbed again, or handed back to CSS
      );
    }
    releaseOverlay();
  }

  function onPointerDown(e: PointerEvent) {
    if (!e.isPrimary || e.pointerType === "mouse" || pointerId !== null) return;
    if (!isPhone() || sheet.dataset.state !== "open") return;
    const target = e.target instanceof Element ? e.target : null;
    if (target?.closest(FORM_FIELD)) return;
    pointerId = e.pointerId;
    downTarget = target;
    startX = e.clientX;
    startY = e.clientY;
    history = [{ t: e.timeStamp, y: e.clientY }];
    state = "pending";
    // Still moving (opening, springing back): caught where it is on screen.
    caught = false;
    if (animation || cssMoving(sheet)) {
      startFollowing(e.clientY);
      follow(baseY);
      caught = true;
    }
  }

  function onPointerMove(e: PointerEvent) {
    if (e.pointerId !== pointerId) return;
    history.push({ t: e.timeStamp, y: e.clientY });
    if (history.length > 32) history.shift();
    if (state === "pending") {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < DECIDE) return;
      // Sideways, or anything the content can scroll for (down while scrolled,
      // up while there is more below): a scroll, not a drag. With nothing to
      // scroll, pulling up rubber-bands the sheet.
      const { scrolled, scrollable } = scrollState(downTarget);
      if (Math.abs(dx) > Math.abs(dy) || (dy > 0 ? scrolled : scrollable)) {
        pointerId = null;
        state = "idle";
        return;
      }
      state = "claimed"; // from now on touchmove can't scroll (onTouchMove)
    }
    if (state === "claimed") {
      if (Math.abs(e.clientY - startY) < HYSTERESIS) return;
      startFollowing(e.clientY);
    }
    if (state === "dragging") {
      // Captured once it really moves, so a tap that caught a moving sheet still reaches its button.
      if (!captured && pointerId !== null && Math.abs(e.clientY - originY) > 2) {
        sheet.setPointerCapture(pointerId);
        captured = true;
      }
      follow(baseY + (e.clientY - originY));
    }
  }

  function onPointerEnd(e: PointerEvent) {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    const wasDragging = state === "dragging";
    state = "idle";
    if (!wasDragging) return;
    history.push({ t: e.timeStamp, y: e.clientY });
    // A tap that only caught a moving sheet (no real drag, say a quick second
    // tap on a low trigger) lets it come to rest; it never closes it.
    const tapped = caught && Math.abs(e.clientY - originY) < HYSTERESIS;
    caught = false;
    release(e.type === "pointercancel" ? 0 : velocity(e.timeStamp), tapped);
  }

  // Must not be passive: a claimed gesture stops the browser from scrolling.
  function onTouchMove(e: TouchEvent) {
    if ((state === "claimed" || state === "dragging") && e.cancelable) e.preventDefault();
  }

  // Opened again (Radix reuses the closing element) or closed some other way.
  const observer = new MutationObserver(() => {
    const now = sheet.dataset.state;
    if (now === lastState) return;
    lastState = now;
    if (now === "open") {
      dismissing = false;
      handBackToCss();
    } else if (!dismissing) {
      handBackToCss();
    }
  });
  observer.observe(sheet, { attributes: true, attributeFilter: ["data-state"] });

  sheet.addEventListener("pointerdown", onPointerDown);
  sheet.addEventListener("pointermove", onPointerMove);
  sheet.addEventListener("pointerup", onPointerEnd);
  sheet.addEventListener("pointercancel", onPointerEnd);
  sheet.addEventListener("touchmove", onTouchMove, { passive: false });
  return () => {
    observer.disconnect();
    sheet.removeEventListener("pointerdown", onPointerDown);
    sheet.removeEventListener("pointermove", onPointerMove);
    sheet.removeEventListener("pointerup", onPointerEnd);
    sheet.removeEventListener("pointercancel", onPointerEnd);
    sheet.removeEventListener("touchmove", onTouchMove);
    animation?.cancel();
  };
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/**
 * For a sheet component: `sheetRef` goes on the sheet (merged with the
 * caller's `ref`), `closeRef` on a hidden close button that the drag presses
 * to close the dialog the usual way.
 */
export function useSheetDrag<T extends HTMLElement>(ref?: Ref<T>) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useCallback(
    (el: T | null) => {
      setRef(ref, el);
      if (!el) return;
      const detach = attachSheetDrag(el, () => closeRef.current?.click());
      return () => {
        detach();
        setRef(ref, null);
      };
    },
    [ref],
  );
  return { sheetRef, closeRef };
}
